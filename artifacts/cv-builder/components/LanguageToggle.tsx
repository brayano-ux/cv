import React from "react";
import { Pressable, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";

export function LanguageToggle() {
  const c = useColors();
  const { lang, toggleLang } = useI18n();

  return (
    <Pressable
      onPress={toggleLang}
      hitSlop={8}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: c.secondary,
        borderColor: c.border,
        borderWidth: 1,
        borderRadius: 999,
        paddingVertical: 4,
        paddingHorizontal: 4,
        gap: 0,
        marginRight: 12,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          backgroundColor: lang === "fr" ? c.primary : "transparent",
          paddingVertical: 4,
          paddingHorizontal: 10,
          borderRadius: 999,
        }}
      >
        <Text
          style={{
            color: lang === "fr" ? c.primaryForeground : c.mutedForeground,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            letterSpacing: 0.5,
          }}
        >
          FR
        </Text>
      </View>
      <View
        style={{
          backgroundColor: lang === "en" ? c.primary : "transparent",
          paddingVertical: 4,
          paddingHorizontal: 10,
          borderRadius: 999,
        }}
      >
        <Text
          style={{
            color: lang === "en" ? c.primaryForeground : c.mutedForeground,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            letterSpacing: 0.5,
          }}
        >
          EN
        </Text>
      </View>
    </Pressable>
  );
}
