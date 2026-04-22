use clipboard_win::{Clipboard, formats::FileList, Setter, Getter};
use napi::{Error, Result};

pub fn copy_files(paths: Vec<String>) -> Result<()> {
    let _clip = Clipboard::new_attempts(10)
        .map_err(|e| Error::from_reason(format!("Failed to open clipboard: {}", e)))?;

    FileList.write_clipboard(&paths)
        .map_err(|e| Error::from_reason(format!("Failed to write files: {}", e)))?;

    Ok(())
}

pub fn paste_files() -> Result<Option<Vec<String>>> {
    let _clip = Clipboard::new_attempts(10)
        .map_err(|e| Error::from_reason(format!("Failed to open clipboard: {}", e)))?;

    let mut files = Vec::new();
    match FileList.read_clipboard(&mut files) {
        Ok(_) => {
            if files.is_empty() {
                Ok(None)
            } else {
                Ok(Some(files))
            }
        }
        Err(_) => Ok(None), // No files in clipboard
    }
}
