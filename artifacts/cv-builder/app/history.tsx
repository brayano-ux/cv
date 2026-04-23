import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Card, EmptyState, Eyebrow } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templates";
import { useHistory } from "@/store/history";

export default function HistoryScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, remove, clear } = useHistory();
  const { t, lang } = useI18n();

  const onClear = () => {
    if (!items.length) return;
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm(t.history.clearTitle)) clear();
    } else {
      Alert.alert(t.history.clearTitle, t.history.clearDesc, [
        { text: t.common.cancel, style: "cancel" },
        { text: t.history.clearAll, style: "destructive", onPress: clear },
      ]);
    }
  };

  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: insets.bottom + webBottom + 30,
        gap: 12,
      }}
    >
      <View>
        <Eyebrow>{t.history.eyebrow}</Eyebrow>
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            color: c.foreground,
            letterSpacing: -0.4,
            marginTop: 4,
          }}
        >
          {t.history.title}
        </Text>
      </View>

      {items.length === 0 ? (
        <EmptyState
          title={t.history.empty}
          description={t.history.emptyDesc}
          action={
            <Button label={t.history.generateOne} onPress={() => router.push("/generate")} />
          }
        />
      ) : (
        <>
          <View style={{ gap: 10 }}>
            {items.map((it) => {
              const tpl = TEMPLATES.find((tt) => tt.id === it.template);
              return (
                <Pressable
                  key={it.id}
                  onPress={() => router.push(`/preview/${it.id}`)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
                >
                  <Card style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
                    <View
                      style={{
                        width: 44,
                        height: 56,
                        borderRadius: 6,
                        backgroundColor:
                          it.template === "modernist"
                            ? c.primary
                            : it.template === "executive"
                              ? c.foreground
                              : c.accent,
                      }}
                    />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={{
                          fontFamily: "Inter_600SemiBold",
                          fontSize: 15,
                          color: c.foreground,
                        }}
                        numberOfLines={1}
                      >
                        {it.cv.title || it.cv.identity.fullName || "—"}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter_400Regular",
                          fontSize: 12.5,
                          color: c.mutedForeground,
                        }}
                        numberOfLines={1}
                      >
                        {tpl ? (lang === "fr" ? tpl.nameFr : tpl.nameEn) : it.template} ·{" "}
                        {new Date(it.createdAt).toLocaleDateString(lang)}
                        {it.companyName ? ` · ${it.companyName}` : ""}
                      </Text>
                    </View>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        remove(it.id);
                      }}
                      hitSlop={8}
                    >
                      <Feather name="trash-2" color={c.mutedForeground} size={18} />
                    </Pressable>
                  </Card>
                </Pressable>
              );
            })}
          </View>
          <Button label={t.history.clearAll} variant="ghost" onPress={onClear} />
        </>
      )}
    </ScrollView>
  );
}
