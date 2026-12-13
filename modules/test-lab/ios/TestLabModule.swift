import ExpoModulesCore

public class TestLabModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TestLab")

    // Apple gives no API to detect App Review devices. Their kernel is an internal
    // DEVELOPMENT build. A customer device runs a RELEASE kernel.
    Constant("isAppleInternalBuild") { () -> Bool in
      var systemInfo = utsname()
      uname(&systemInfo)
      let kernelVersion = withUnsafeBytes(of: &systemInfo.version) { bytes in
        String(decoding: bytes.prefix { $0 != 0 }, as: UTF8.self)
      }

      return kernelVersion.contains("/DEVELOPMENT_")
    }
  }
}
