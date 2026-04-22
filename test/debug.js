const { copy, paste } = require('../index.js');

console.log('=== Debug Clipboard Operations ===\n');

// Test 1: Simple path without spaces
console.log('Test 1: Simple path (no spaces)');
const simplePath = '/tmp/simple.txt';
console.log('Copying:', simplePath);
try {
  copy([simplePath]);
  console.log('✓ Copy succeeded');
  const result1 = paste();
  console.log('Paste result:', result1);
  console.log();
} catch (e) {
  console.log('✗ Error:', e.message);
}

// Test 2: Path with spaces
console.log('Test 2: Path with spaces');
const spacePath = '/tmp/foo bar/yolo.txt';
console.log('Copying:', spacePath);
try {
  copy([spacePath]);
  console.log('✓ Copy succeeded');
  const result2 = paste();
  console.log('Paste result:', result2);
  console.log();
} catch (e) {
  console.log('✗ Error:', e.message);
}

// Test 3: Existing file with spaces
console.log('Test 3: Actual file with spaces');
const home = require('os').homedir();
// Most Macs have an "Application Support" folder
const realPath = home + '/Library/Application Support';
console.log('Copying:', realPath);
try {
  copy([realPath]);
  console.log('✓ Copy succeeded');
  const result3 = paste();
  console.log('Paste result:', result3);
  console.log();
} catch (e) {
  console.log('✗ Error:', e.message);
}

// Test 4: Multiple paths, some with spaces
console.log('Test 4: Multiple paths with and without spaces');
const paths = [
  home + '/Documents',
  home + '/Library/Application Support',
  home + '/Downloads'
];
console.log('Copying:', paths);
try {
  copy(paths);
  console.log('✓ Copy succeeded');
  const result4 = paste();
  console.log('Paste result:', result4);
  console.log('Count - Expected:', paths.length, 'Got:', result4 ? result4.length : 0);
} catch (e) {
  console.log('✗ Error:', e.message);
}
