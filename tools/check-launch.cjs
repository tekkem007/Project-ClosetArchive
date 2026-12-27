// Run a trusted Metro production JS bundle under Node with native modules and Fabric mocked.
// This exercises the real app entry point, Redux hydration and stack/tab routers.
// It checks the rendered view tree, not Android layout or device compatibility.
const assert = require("node:assert/strict");
const populated = process.argv.includes("--populated");
const delayed = process.argv.includes("--no-insets");
let frame = "",
  error;
const fixture = JSON.stringify({
  itemsList: JSON.stringify({
    items: [
      {
        id: "test",
        name: "Linen shirt",
        type: "Shirt",
        category: 0,
        image: "",
        logIds: [],
        collection: [],
        laundryCounter: 0,
      },
    ],
    logs: [],
    collectionTags: [],
  }),
});
const fs = require("fs"),
  vm = require("vm");
const out = console.log;
const d = {
  width: 1080,
  height: 2400,
  scale: 3,
  fontScale: 1,
  densityDpi: 480,
};
const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 25, bottom: 20, left: 0, right: 0 },
};
const constants = {
  reactNativeVersion: { major: 0, minor: 82, patch: 1 },
  Version: 36,
  Dimensions: { windowPhysicalPixels: d, screenPhysicalPixels: d },
  initialWindowMetrics: delayed ? null : metrics,
  initialAppState: "active",
  isRTL: false,
  DocumentDir: "/files",
  defaultFontScale: 1,
  DEFAULT_BACKGROUND_COLOR: 0,
};
const mod = {
  ...constants,
  getConstants: () => constants,
  getColorScheme: () => (populated ? "dark" : "light"),
  getCurrentAppState: () => {},
  reportException: e => {
    error = e.message;
    out(error);
  },
  getEnforcing: () => null,
  exists: (path, cb) => cb(path.endsWith("persistStore")),
  mkdir: () => Promise.resolve(),
  readFile: () =>
    populated ? Promise.resolve(fixture) : Promise.reject("missing"),
  writeFile: () => Promise.resolve(),
  hide: () => out("splash hidden"),
  requestMultiplePermissions: () => Promise.resolve({}),
  getInitialNotification: () => Promise.resolve(null),
};
const none = () => {};
const mock = new Proxy(mod, { get: (obj, k) => (k in obj ? obj[k] : none) });
const native = new Proxy({}, { get: (_, n) => mock });
let fabric = new Proxy(
  {
    createNode: (tag, name, root, props, handle) => {
      if (name === "RNCSafeAreaProvider" && !delayed)
        setTimeout(
          () => handle.memoizedProps.onInsetsChange({ nativeEvent: metrics }),
          30,
        );
      return { tag, name, props, c: [] };
    },
    appendChild: (a, b) => a.c.push(b),
    createChildSet: () => [],
    appendChildToSet: (a, b) => a.push(b),
    cloneNode: x => ({ ...x }),
    cloneNodeWithNewChildren: x => ({ ...x, c: [] }),
    cloneNodeWithNewProps: (x, p) => ({ ...x, props: { ...x.props, ...p } }),
    cloneNodeWithNewChildrenAndProps: (x, p) => ({
      ...x,
      c: [],
      props: { ...x.props, ...p },
    }),
    completeRoot: (n, c) => {
      frame = JSON.stringify(c);
    },
  },
  { get: (obj, k) => obj[k] || none },
);
const context = {
  console,
  performance,
  process: { env: {} },
  globalThis: null,
  __turboModuleProxy: name =>
    [
      "NativeReactNativeFeatureFlags",
      "ReactNativeFeatureFlags",
      "NativePerformance",
      "PerformanceObserver",
      "NativePerformanceObserver",
      "NativeIdleCallbacks",
      "NativeMicrotasksCxx",
      "NativeDOM",
      "NativeMutationObserver",
      "NativeIntersectionObserver",
    ].includes(name)
      ? null
      : mock,
  nativeModuleProxy: native,
  nativeFabricUIManager: fabric,
  nativeLoggingHook: none,
  nativePerformanceNow: () => performance.now(),
  RN$LegacyInterop_UIManager_getConstants: () => ({}),
  RN$LegacyInterop_UIManager_getConstantsForViewManager: () => ({}),
  RN$LegacyInterop_UIManager_getDefaultEventTypes: () => ({}),
  RN$Bridgeless: true,
  RN$TurboInterop: true,
  RN$UnifiedNativeModuleProxy: true,
  RN$registerCallableModule: none,
  RN$hasViewConfig: () => true,
  setImmediate,
  clearImmediate,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  queueMicrotask,
  requestAnimationFrame: f => setTimeout(() => f(performance.now()), 15),
  cancelAnimationFrame: clearTimeout,
  URL,
  URLSearchParams,
  TextEncoder,
  TextDecoder,
  Buffer,
  alert: out,
  structuredClone,
};
context.global = context.globalThis = context;
process.on("uncaughtException", e => {
  out(String(e.stack || e).slice(-1100));
  process.exit(1);
});
let src = fs.readFileSync(process.argv[2] || "app.jsbundle", "utf8");
vm.runInNewContext(src, context);
Object.assign(context, {
  queueMicrotask,
  setTimeout,
  setInterval,
  setImmediate,
  clearImmediate,
  clearTimeout,
  clearInterval,
  requestAnimationFrame: f => setTimeout(() => f(performance.now()), 15),
});
vm.runInNewContext(
  'RN$AppRegistry.runApplication("Closet-Archive",{rootTag:1,fabric:true,initialProps:{}});',
  context,
);

setTimeout(() => {
  const route = JSON.parse(frame || "[]");
  out("Initial screen", frame.match(/"screenId":"([^"]+)"/)?.[1]);
  assert.ok(route.length);
  assert.equal(error, undefined);
  assert.match(frame, /"screenId":"StackNavHome-/);
  for (const label of [
    "My closet",
    "Outfits",
    "Laundry",
    "Stats",
    ...(populated ? ["Linen shirt"] : ["Your closet is empty", "Add clothing"]),
  ]) {
    assert.ok(
      frame.includes(JSON.stringify(label)),
      label + " was missing on launch",
    );
  }
  out(
    "PASS",
    populated ? "saved wardrobe" : "fresh install",
    delayed ? "without initial insets" : "with insets",
  );
  process.exit(0);
}, 1600);
