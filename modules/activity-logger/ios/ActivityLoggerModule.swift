import ExpoModulesCore

public class ActivityLoggerModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ActivityLogger")

    AsyncFunction("exportLogs") { (logsJson: String) -> String in
      let fileManager = FileManager.default
      guard let documentsURL = fileManager.urls(for: .documentDirectory, in: .userDomainMask).first else {
        throw NSError(domain: "ActivityLogger", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not find documents directory"])
      }
      
      let fileURL = documentsURL.appendingPathComponent("agent_activity_log.json")
      
      do {
        try logsJson.write(to: fileURL, atomically: true, encoding: .utf8)
        return fileURL.path
      } catch {
        throw NSError(domain: "ActivityLogger", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to write logs to file: \(error.localizedDescription)"])
      }
    }

    AsyncFunction("saveSetting") { (key: String, value: String) in
      let fileManager = FileManager.default
      guard let documentsURL = fileManager.urls(for: .documentDirectory, in: .userDomainMask).first else { return }
      let fileURL = documentsURL.appendingPathComponent("settings_\(key).txt")
      try? value.write(to: fileURL, atomically: true, encoding: .utf8)
    }

    AsyncFunction("getSetting") { (key: String) -> String? in
      let fileManager = FileManager.default
      guard let documentsURL = fileManager.urls(for: .documentDirectory, in: .userDomainMask).first else { return nil }
      let fileURL = documentsURL.appendingPathComponent("settings_\(key).txt")
      return try? String(contentsOf: fileURL, encoding: .utf8)
    }
  }
}
