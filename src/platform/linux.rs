use std::process::{Command, Stdio};
use std::io::Write;
use napi::{Error, Result};

fn detect_clipboard_tool() -> Result<(&'static str, &'static str)> {
    // Check Wayland first
    if std::env::var("WAYLAND_DISPLAY").is_ok() {
        if Command::new("wl-copy").arg("--version").output().is_ok() {
            return Ok(("wl-copy", "wl-paste"));
        }
    }

    // Fall back to X11
    if Command::new("xclip").arg("-version").output().is_ok() {
        return Ok(("xclip", "xclip"));
    }

    if Command::new("xsel").arg("--version").output().is_ok() {
        return Ok(("xsel", "xsel"));
    }

    Err(Error::from_reason(
        "No clipboard tool found. Please install xclip, xsel, or wl-clipboard"
    ))
}

pub fn copy_files(paths: Vec<String>) -> Result<()> {
    let (copy_cmd, _) = detect_clipboard_tool()?;

    // Create URI list format (text/uri-list MIME type)
    let uri_list = paths
        .iter()
        .map(|p| format!("file://{}", p))
        .collect::<Vec<_>>()
        .join("\n");

    let mut child = if copy_cmd == "wl-copy" {
        Command::new(copy_cmd)
            .arg("--type")
            .arg("text/uri-list")
            .stdin(Stdio::piped())
            .spawn()
            .map_err(|e| Error::from_reason(format!("Failed to spawn {}: {}", copy_cmd, e)))?
    } else {
        // xclip
        Command::new(copy_cmd)
            .arg("-selection")
            .arg("clipboard")
            .arg("-t")
            .arg("text/uri-list")
            .stdin(Stdio::piped())
            .spawn()
            .map_err(|e| Error::from_reason(format!("Failed to spawn {}: {}", copy_cmd, e)))?
    };

    child.stdin.as_mut().unwrap()
        .write_all(uri_list.as_bytes())
        .map_err(|e| Error::from_reason(format!("Failed to write to stdin: {}", e)))?;

    child.wait()
        .map_err(|e| Error::from_reason(format!("Command failed: {}", e)))?;

    Ok(())
}

pub fn paste_files() -> Result<Option<Vec<String>>> {
    let (_, paste_cmd) = detect_clipboard_tool()?;

    let output = if paste_cmd == "wl-paste" {
        Command::new(paste_cmd)
            .arg("--type")
            .arg("text/uri-list")
            .output()
    } else {
        // xclip
        Command::new(paste_cmd)
            .arg("-selection")
            .arg("clipboard")
            .arg("-t")
            .arg("text/uri-list")
            .arg("-o")
            .output()
    };

    let output = output.map_err(|e| Error::from_reason(format!("Failed to run {}: {}", paste_cmd, e)))?;

    if !output.status.success() || output.stdout.is_empty() {
        return Ok(None);
    }

    let uri_list = String::from_utf8_lossy(&output.stdout);
    let paths: Vec<String> = uri_list
        .lines()
        .filter_map(|line| {
            if line.starts_with("file://") {
                Some(line[7..].to_string())
            } else {
                None
            }
        })
        .collect();

    if paths.is_empty() {
        Ok(None)
    } else {
        Ok(Some(paths))
    }
}
