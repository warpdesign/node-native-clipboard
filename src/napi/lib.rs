#![deny(clippy::all)]
#![allow(unexpected_cfgs)]

#[macro_use]
extern crate napi_derive;

#[cfg(target_os = "macos")]
#[path = "../platform/macos.rs"]
mod macos;

#[cfg(target_os = "windows")]
#[path = "../platform/windows.rs"]
mod windows;

#[cfg(target_os = "linux")]
#[path = "../platform/linux.rs"]
mod linux;

/// Copy file paths to the native clipboard
#[napi]
pub fn copy(paths: Vec<String>) -> napi::Result<()> {
    #[cfg(target_os = "macos")]
    return macos::copy_files(paths);

    #[cfg(target_os = "windows")]
    return windows::copy_files(paths);

    #[cfg(target_os = "linux")]
    return linux::copy_files(paths);

    #[cfg(not(any(target_os = "macos", target_os = "windows", target_os = "linux")))]
    {
        let _ = paths;
        Err(napi::Error::from_reason("Unsupported platform"))
    }
}

/// Retrieve file paths from the native clipboard (if any)
#[napi]
pub fn paste() -> napi::Result<Option<Vec<String>>> {
    #[cfg(target_os = "macos")]
    return macos::paste_files();

    #[cfg(target_os = "windows")]
    return windows::paste_files();

    #[cfg(target_os = "linux")]
    return linux::paste_files();

    #[cfg(not(any(target_os = "macos", target_os = "windows", target_os = "linux")))]
    Err(napi::Error::from_reason("Unsupported platform"))
}
