package com.necessityindia.b2b

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class SplashBridgeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "SplashBridge"

  @ReactMethod
  fun markReady() {
    MainActivity.isReactSplashReady = true
  }
}
