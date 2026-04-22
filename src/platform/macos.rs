use cocoa_foundation::base::{id, nil};
use cocoa_foundation::foundation::{NSArray, NSString};
use napi::{Error, Result};
use objc::runtime::Class;
use objc::{msg_send, sel, sel_impl};
use std::ffi::CStr;

pub fn copy_files(paths: Vec<String>) -> Result<()> {
    unsafe {
        // Get NSPasteboard class and general pasteboard instance
        let pasteboard_class = Class::get("NSPasteboard")
            .ok_or_else(|| Error::from_reason("NSPasteboard class not found"))?;

        let pasteboard: id = msg_send![pasteboard_class, generalPasteboard];

        if pasteboard == nil {
            return Err(Error::from_reason("Failed to get general pasteboard"));
        }

        // Clear existing content
        let _: () = msg_send![pasteboard, clearContents];

        // Create NSURL array
        let url_class = Class::get("NSURL")
            .ok_or_else(|| Error::from_reason("NSURL class not found"))?;

        let mut urls: Vec<id> = Vec::new();

        for path in paths {
            // Create NSString from path
            let ns_path = NSString::alloc(nil);
            let ns_path: id = msg_send![ns_path, initWithUTF8String: path.as_ptr()];

            // Create NSURL from file path
            let url: id = msg_send![url_class, fileURLWithPath: ns_path];

            if url != nil {
                urls.push(url);
            }
        }

        if urls.is_empty() {
            return Err(Error::from_reason("No valid file URLs created"));
        }

        // Create NSArray from URLs
        let ns_array = NSArray::arrayWithObjects(nil, &urls);

        // Write file URLs to pasteboard
        let success: bool = msg_send![pasteboard, writeObjects: ns_array];

        if success {
            Ok(())
        } else {
            Err(Error::from_reason("Failed to write to pasteboard"))
        }
    }
}

pub fn paste_files() -> Result<Option<Vec<String>>> {
    unsafe {
        // Get NSPasteboard class and general pasteboard instance
        let pasteboard_class = Class::get("NSPasteboard")
            .ok_or_else(|| Error::from_reason("NSPasteboard class not found"))?;

        let pasteboard: id = msg_send![pasteboard_class, generalPasteboard];

        if pasteboard == nil {
            return Err(Error::from_reason("Failed to get general pasteboard"));
        }

        // Create array with NSURL class
        let url_class = Class::get("NSURL")
            .ok_or_else(|| Error::from_reason("NSURL class not found"))?;

        let class_ptr = url_class as *const _ as *mut _;
        let classes = NSArray::arrayWithObject(nil, class_ptr);

        // Create options dictionary
        let dict_class = Class::get("NSDictionary")
            .ok_or_else(|| Error::from_reason("NSDictionary class not found"))?;

        let key_string = NSString::alloc(nil);
        let key: id = msg_send![key_string, initWithUTF8String: b"NSPasteboardURLReadingFileURLsOnlyKey\0".as_ptr()];

        let number_class = Class::get("NSNumber")
            .ok_or_else(|| Error::from_reason("NSNumber class not found"))?;

        let yes_value: id = msg_send![number_class, numberWithBool: true];

        let options: id = msg_send![dict_class, dictionaryWithObject:yes_value forKey:key];

        // Read objects from pasteboard
        let urls: id = msg_send![
            pasteboard,
            readObjectsForClasses: classes
            options: options
        ];

        if urls == nil {
            return Ok(None);
        }

        // Get count of URLs
        let count: usize = msg_send![urls, count];

        if count == 0 {
            return Ok(None);
        }

        // Extract file paths from URLs
        let mut paths = Vec::new();

        for i in 0..count {
            let url: id = msg_send![urls, objectAtIndex: i];

            if url != nil {
                let path_obj: id = msg_send![url, path];

                if path_obj != nil {
                    // Convert NSString to Rust String
                    let utf8: *const i8 = msg_send![path_obj, UTF8String];

                    if !utf8.is_null() {
                        let c_str = CStr::from_ptr(utf8);
                        if let Ok(rust_str) = c_str.to_str() {
                            paths.push(rust_str.to_string());
                        }
                    }
                }
            }
        }

        if paths.is_empty() {
            Ok(None)
        } else {
            Ok(Some(paths))
        }
    }
}
