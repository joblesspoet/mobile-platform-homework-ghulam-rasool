package expo.modules.activitylogger

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream

class ActivityLoggerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ActivityLogger")

    AsyncFunction("exportLogs") { logsJson: String ->
      val context = appContext.reactContext ?: throw Exception("React context not found")
      val file = File(context.getExternalFilesDir(null), "agent_activity_log.json")
      
      FileOutputStream(file).use { 
        it.write(logsJson.toByteArray()) 
      }
      
      file.absolutePath
    }

    AsyncFunction("saveSetting") { key: String, value: String ->
      val context = appContext.reactContext ?: return@AsyncFunction
      val file = File(context.filesDir, "settings_$key.txt")
      FileOutputStream(file).use { 
        it.write(value.toByteArray()) 
      }
    }

    AsyncFunction("getSetting") { key: String ->
      val context = appContext.reactContext ?: return@AsyncFunction null
      val file = File(context.filesDir, "settings_$key.txt")
      if (file.exists()) {
        file.readText()
      } else {
        null
      }
    }
  }
}
