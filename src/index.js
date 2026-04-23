const { existsSync, readFileSync } = require('fs')
const { join } = require('path')

const { platform, arch } = process

let nativeBinding = null
let localFileExisted = false
let loadError = null

function isMusl() {
  // For non-Linux platforms, always return false
  if (!process.report || typeof process.report.getReport !== 'function') {
    try {
      const lddPath = require('child_process').execSync('which ldd').toString().trim()
      return readFileSync(lddPath, 'utf8').includes('musl')
    } catch (e) {
      return false
    }
  } else {
    const { glibcVersionRuntime } = process.report.getReport().header
    return !glibcVersionRuntime
  }
}

// __dirname is src/, need to go up to root then to build/
const buildDir = join(__dirname, '..', 'build')

switch (platform) {
  case 'darwin':
    switch (arch) {
      case 'x64':
        localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.darwin-x64.node'))
        try {
          if (localFileExisted) {
            nativeBinding = require(join(buildDir, 'node-native-clipboard.darwin-x64.node'))
          }
        } catch (e) {
          loadError = e
        }
        break
      case 'arm64':
        localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.darwin-arm64.node'))
        try {
          if (localFileExisted) {
            nativeBinding = require(join(buildDir, 'node-native-clipboard.darwin-arm64.node'))
          }
        } catch (e) {
          loadError = e
        }
        break
      default:
        throw new Error(`Unsupported architecture on macOS: ${arch}`)
    }
    break
  case 'win32':
    switch (arch) {
      case 'x64':
        localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.win32-x64-msvc.node'))
        try {
          if (localFileExisted) {
            nativeBinding = require(join(buildDir, 'node-native-clipboard.win32-x64-msvc.node'))
          }
        } catch (e) {
          loadError = e
        }
        break
      case 'arm64':
        localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.win32-arm64-msvc.node'))
        try {
          if (localFileExisted) {
            nativeBinding = require(join(buildDir, 'node-native-clipboard.win32-arm64-msvc.node'))
          }
        } catch (e) {
          loadError = e
        }
        break
      default:
        throw new Error(`Unsupported architecture on Windows: ${arch}`)
    }
    break
  case 'linux':
    switch (arch) {
      case 'x64':
        if (isMusl()) {
          localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.linux-x64-musl.node'))
          try {
            if (localFileExisted) {
              nativeBinding = require(join(buildDir, 'node-native-clipboard.linux-x64-musl.node'))
            }
          } catch (e) {
            loadError = e
          }
        } else {
          localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.linux-x64-gnu.node'))
          try {
            if (localFileExisted) {
              nativeBinding = require(join(buildDir, 'node-native-clipboard.linux-x64-gnu.node'))
            }
          } catch (e) {
            loadError = e
          }
        }
        break
      case 'arm64':
        if (isMusl()) {
          localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.linux-arm64-musl.node'))
          try {
            if (localFileExisted) {
              nativeBinding = require(join(buildDir, 'node-native-clipboard.linux-arm64-musl.node'))
            }
          } catch (e) {
            loadError = e
          }
        } else {
          localFileExisted = existsSync(join(buildDir, 'node-native-clipboard.linux-arm64-gnu.node'))
          try {
            if (localFileExisted) {
              nativeBinding = require(join(buildDir, 'node-native-clipboard.linux-arm64-gnu.node'))
            }
          } catch (e) {
              loadError = e
          }
        }
        break
      default:
        throw new Error(`Unsupported architecture on Linux: ${arch}`)
    }
    break
  default:
    throw new Error(`Unsupported OS: ${platform}, architecture: ${arch}`)
}

if (!nativeBinding) {
  if (loadError) {
    throw loadError
  }
  throw new Error(`Failed to load native binding`)
}

const { copy, paste } = nativeBinding

// Clipboard monitoring
let listenerIdCounter = 0
const listeners = new Map()

/**
 * Listen for clipboard changes
 * @param {Function} callback - Called when clipboard changes: callback({ files, timestamp })
 * @param {Object} options - Configuration options
 * @param {number} options.interval - Polling interval in milliseconds (default: 2000)
 * @returns {number} Listener ID
 */
function listen(callback, options = {}) {
  const interval = options.interval || 2000 // Default 2 seconds
  const listenerId = ++listenerIdCounter

  // Initialize with current clipboard state
  let lastFiles
  try {
    lastFiles = paste()
  } catch (e) {
    lastFiles = null // If paste fails, start with null
  }

  let stopped = false
  let timeoutId

  // Polling function using setTimeout (not setInterval)
  // This ensures each poll completes before scheduling the next
  function poll() {
    if (stopped) return

    try {
      const currentFiles = paste()

      // Check if content changed
      const changed = !areFileListsEqual(lastFiles, currentFiles)

      if (changed) {
        // Clipboard changed! Trigger callback
        callback({
          files: currentFiles,
          timestamp: Date.now() / 1000 // Unix timestamp in seconds
        })
      }

      lastFiles = currentFiles
    } catch (error) {
      console.error('Clipboard listen error:', error)
    }

    // Schedule next poll
    timeoutId = setTimeout(poll, interval)
  }

  // Start polling
  timeoutId = setTimeout(poll, interval)

  listeners.set(listenerId, { timeoutId, stop: () => { stopped = true } })

  return listenerId
}

/**
 * Stop listening to clipboard changes
 * @param {number} listenerId - ID returned from listen()
 */
function unlisten(listenerId) {
  const listener = listeners.get(listenerId)
  if (listener) {
    listener.stop()
    clearTimeout(listener.timeoutId)
    listeners.delete(listenerId)
  }
}

/**
 * Helper: Compare two file lists for equality
 * Uses simple length check and early exit for performance with large lists
 * @private
 */
function areFileListsEqual(a, b) {
  // Both null or undefined
  if (a == null && b == null) return true

  // One is null, other isn't
  if (a == null || b == null) return false

  // Different lengths - fast check for large lists
  if (a.length !== b.length) return false

  // Compare each path - exits early on first difference
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }

  return true
}

module.exports.copy = copy
module.exports.paste = paste
module.exports.listen = listen
module.exports.unlisten = unlisten
