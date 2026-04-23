import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { setBaseUrl } from "@workspace/api-client-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LanguageToggle } from "@/components/LanguageToggle";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { HistoryProvider } from "@/store/history";
import { ProfileProvider } from "@/store/profile";

if (process.env.EXPO_PUBLIC_DOMAIN) {
  setBaseUrl(`https://${process.env.EXPO_PUBLIC_DOMAIN}`);
}

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const { t } = useI18n();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#f6f5f0" },
        headerTitleStyle: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
        headerTintColor: "#0f3460",
        headerShadowVisible: false,
        headerBackTitle: t.common.back,
        contentStyle: { backgroundColor: "#f6f5f0" },
        headerRight: () => <LanguageToggle />,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: t.profile.header }} />
      <Stack.Screen name="generate" options={{ title: t.generate.title }} />
      <Stack.Screen name="preview/[id]" options={{ title: t.preview.eyebrow }} />
      <Stack.Screen name="history" options={{ title: t.history.title }} />
      <Stack.Screen name="tracker" options={{ title: t.tracker.title }} />
      <Stack.Screen name="import-cv" options={{ title: t.importCv.title }} />
      <Stack.Screen
        name="cover-letter/[id]"
        options={{ title: t.coverLetter.title }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [fontTimeout, setFontTimeout] = React.useState(false);

  useEffect(() => {
    const t = setTimeout(() => setFontTimeout(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError || fontTimeout) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError, fontTimeout]);

  if (!fontsLoaded && !fontError && !fontTimeout) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <I18nProvider>
                <ProfileProvider>
                  <HistoryProvider>
                    <RootLayoutNav />
                  </HistoryProvider>
                </ProfileProvider>
              </I18nProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
