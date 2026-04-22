use arboard::Clipboard;
use std::path::PathBuf;
use napi::{Error, Result};

pub fn copy_files(paths: Vec<String>) -> Result<()> {
    let mut clipboard = Clipboard::new()
        .map_err(|e| Error::from_reason(format!("Failed to access clipboard: {}", e)))?;

    // Convert String paths to PathBuf
    let path_refs: Vec<PathBuf> = paths.into_iter().map(PathBuf::from).collect();

    // Native file list API - handles text/uri-list internally
    clipboard.set().file_list(&path_refs)
        .map_err(|e| Error::from_reason(format!("Failed to copy files: {}", e)))?;

    Ok(())
}

pub fn paste_files() -> Result<Option<Vec<String>>> {
    let mut clipboard = Clipboard::new()
        .map_err(|e| Error::from_reason(format!("Failed to access clipboard: {}", e)))?;

    // Native file list API - parses text/uri-list automatically
    match clipboard.get().file_list() {
        Ok(paths) => {
            let string_paths: Vec<String> = paths
                .into_iter()
                .map(|p| p.to_string_lossy().to_string())
                .collect();

            if string_paths.is_empty() {
                Ok(None)
            } else {
                Ok(Some(string_paths))
            }
        }
        Err(_) => Ok(None), // No files in clipboard
    }
}
