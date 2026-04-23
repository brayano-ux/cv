import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import { Alert, Image, Platform, Pressable, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";

export function PhotoPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (next: string | undefined) => void;
}) {
  const c = useColors();
  const { t } = useI18n();

  const pick = async () => {
    if (Platform.OS !== "web") {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(t.profile.photoPermDenied);
        return;
      }
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    if (asset.base64) {
      const mime = asset.mimeType ?? "image/jpeg";
      onChange(`data:${mime};base64,${asset.base64}`);
    } else if (asset.uri) {
      onChange(asset.uri);
    }
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
      <Pressable
        onPress={pick}
        style={({ pressed }) => ({
          width: 86,
          height: 86,
          borderRadius: 43,
          backgroundColor: c.secondary,
          borderColor: c.border,
          borderWidth: 1,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          opacity: pressed ? 0.85 : 1,
        })}
      >
        {value ? (
          <Image
            source={{ uri: value }}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <Feather name="camera" size={26} color={c.mutedForeground} />
        )}
      </Pressable>
      <View style={{ flex: 1, gap: 6 }}>
        <Pressable
          onPress={pick}
          style={({ pressed }) => ({
            backgroundColor: c.primary,
            paddingVertical: 9,
            paddingHorizontal: 14,
            borderRadius: c.radius,
            alignSelf: "flex-start",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text
            style={{
              color: c.primaryForeground,
              fontFamily: "Inter_600SemiBold",
              fontSize: 13,
            }}
          >
            {value ? t.profile.changePhoto : t.profile.addPhoto}
          </Text>
        </Pressable>
        {value ? (
          <Pressable
            onPress={() => onChange(undefined)}
            hitSlop={6}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Text
              style={{
                color: c.destructive,
                fontFamily: "Inter_500Medium",
                fontSize: 12,
              }}
            >
              {t.profile.removePhoto}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
