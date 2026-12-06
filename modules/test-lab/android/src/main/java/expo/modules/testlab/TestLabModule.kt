package expo.modules.testlab

import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TestLabModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TestLab")

    Constant("isTestLab") {
      val contentResolver = appContext.reactContext?.contentResolver ?: return@Constant false

      Settings.System.getString(contentResolver, "firebase.test.lab") == "true"
    }
  }
}
