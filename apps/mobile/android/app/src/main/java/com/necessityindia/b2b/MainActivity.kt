package com.necessityindia.b2b

import android.os.Build
import android.os.Bundle
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  companion object {
    @Volatile
    var isReactSplashReady: Boolean = false
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    isReactSplashReady = false
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      val splashScreen = installSplashScreen()
      splashScreen.setKeepOnScreenCondition { !isReactSplashReady }
    } else {
      setTheme(R.style.AppTheme)
    }
    super.onCreate(null)
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "NecessityMobile"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
