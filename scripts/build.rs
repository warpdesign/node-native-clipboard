fn main() {
  napi_build::setup();

  // Only link Apple frameworks when building for macOS
  let target = std::env::var("TARGET").unwrap_or_default();
  if target.contains("apple") || target.contains("darwin") {
    println!("cargo:rustc-link-lib=framework=AppKit");
    println!("cargo:rustc-link-lib=framework=Foundation");
  }
}
