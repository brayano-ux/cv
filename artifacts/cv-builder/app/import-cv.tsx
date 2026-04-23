import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Platform, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useImportCv } from "@workspace/api-client-react";

import { Button, Card, Eyebrow, Input } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import { useProfile } from "@/store/profile";

export default function ImportCvScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setProfile, profile } = useProfile();
  const { t, lang } = useI18n();
  const [text, setText] = useState("");
  const importMutation = useImportCv();

  const onImport = async () => {
    if (!text.trim()) return;
    const proceed = async () => {
      const cv = await importMutation.mutateAsync({
        data: { text, language: lang },
      });
      setProfile({
        ...cv,
        identity: { ...cv.identity, photo: profile.identity.photo },
      });
      if (Platform.OS === "web") {
        if (typeof window !== "undefined") window.alert(t.importCv.successDesc);
      } else {
        Alert.alert(t.importCv.success, t.importCv.successDesc);
      }
      router.replace("/profile");
    };

    if (profile.identity.fullName || profile.experience.length) {
      if (Platform.OS === "web") {
        if (
          typeof window !== "undefined" &&
          window.confirm(t.importCv.replaceDesc)
        )
          await proceed();
      } else {
        Alert.alert(t.importCv.replaceTitle, t.importCv.replaceDesc, [
          { text: t.common.cancel, style: "cancel" },
          { text: t.common.continue, onPress: proceed },
        ]);
      }
    } else {
      await proceed();
    }
  };

  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <KeyboardAwareScrollView
      bottomOffset={20}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: insets.bottom + webBottom + 30,
        gap: 14,
      }}
    >
      <View>
        <Eyebrow>{t.importCv.eyebrow}</Eyebrow>
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: c.foreground,
            letterSpacing: -0.4,
            marginTop: 4,
          }}
        >
          {t.importCv.title}
        </Text>
        <Text
          style={{
            color: c.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            marginTop: 6,
            lineHeight: 19,
          }}
        >
          {t.importCv.subtitle}
        </Text>
      </View>

      <Card>
        <Input
          label={t.importCv.pasteLabel}
          value={text}
          onChangeText={setText}
          multiline
          placeholder={t.importCv.pastePlaceholder}
          style={{ minHeight: 280, textAlignVertical: "top" }}
        />
      </Card>

      {importMutation.error ? (
        <Card style={{ backgroundColor: "#fdecec", borderColor: c.destructive }}>
          <Text
            style={{
              color: c.destructive,
              fontFamily: "Inter_500Medium",
              fontSize: 13,
            }}
          >
            {t.common.somethingWrong}
          </Text>
        </Card>
      ) : null}

      <Button
        label={importMutation.isPending ? t.common.loading : t.importCv.parse}
        loading={importMutation.isPending}
        onPress={onImport}
        disabled={!text.trim()}
        icon={<Feather name="upload" color={c.primaryForeground} size={18} />}
      />
    </KeyboardAwareScrollView>
  );
}
