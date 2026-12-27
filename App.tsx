import "./global.css";
import {
  I18nManager,
  StatusBar,
  useColorScheme,
  View,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import Navigator from "./routers/stack";
import { PaperProvider, MD3DarkTheme, MD3LightTheme } from "react-native-paper";
import SplashScreen from "react-native-splash-screen";
import { ReactElement, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider as ReduxProvider } from "react-redux";
import { store, persistor } from "./redux/store";
import { PersistGate } from "redux-persist/integration/react";

import { night, paper } from "./components/Wardrobe";

function App(): ReactElement {
  const isDarkMode = useColorScheme() === "dark";

  const base = isDarkMode ? MD3DarkTheme : MD3LightTheme;
  const palette = isDarkMode ? night : paper;
  const backgroundStyle = {
    backgroundColor: palette.bg,
  };

  useEffect(() => {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    SplashScreen.hide();
  }, []);
  return (
    <SafeAreaProvider
      initialMetrics={
        initialWindowMetrics ?? {
          frame: {
            x: 0,
            y: 0,
            width: Dimensions.get("window").width,
            height: Dimensions.get("window").height,
          },
          insets: { top: 0, right: 0, bottom: 0, left: 0 },
        }
      }
    >
      <ReduxProvider store={store}>
        <PersistGate
          loading={
            <View
              style={{
                flex: 1,
                backgroundColor: palette.bg,
                justifyContent: "center",
              }}
            >
              <ActivityIndicator size="large" color={palette.accent} />
            </View>
          }
          persistor={persistor}
        >
          <PaperProvider
            theme={{
              ...base,
              roundness: 4,
              colors: {
                ...base.colors,
                primary: palette.accent,
                background: palette.bg,
                onSurface: palette.ink,
                surface: palette.bg,
                onSurfaceVariant: palette.dim,
              },
            }}
          >
            <SafeAreaView style={[backgroundStyle, { flex: 1 }]}>
              <StatusBar
                barStyle={isDarkMode ? "light-content" : "dark-content"}
                backgroundColor={backgroundStyle.backgroundColor}
              />
              <GestureHandlerRootView style={{ flex: 1 }}>
                <Navigator />
              </GestureHandlerRootView>
            </SafeAreaView>
          </PaperProvider>
        </PersistGate>
      </ReduxProvider>
    </SafeAreaProvider>
  );
}

export default App;
