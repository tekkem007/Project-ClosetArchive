package com.myclosetx.cutout;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.*;
import com.facebook.react.uimanager.ViewManager;
import java.util.*;

public final class CutoutPackage implements ReactPackage {
  @Override
  public List<NativeModule> createNativeModules(ReactApplicationContext context) {
    return Collections.singletonList(new CutoutModule(context));
  }

  @Override
  public List<ViewManager> createViewManagers(ReactApplicationContext context) {
    return Collections.emptyList();
  }

  @Override
  public NativeModule getModule(String name, ReactApplicationContext context) {
    return "ClosetCutout".equals(name) ? new CutoutModule(context) : null;
  }
}
