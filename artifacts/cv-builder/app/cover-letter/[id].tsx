import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGenerateCoverLetter } from "@workspace/api-client-react";

import { Button, Card, Chip, EmptyState, Eyebrow, Input } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import { renderCoverLetterHtml } from "@/lib/templates";
import type { Tone } from "@/lib/types";
import { useHistory } from "@/store/history";

const TONE_IDS: Tone[] = ["professional", "impactful", "concise", "friendly"];

export default function CoverLetterScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, update } = useHistory();
  const { t, lang } = useI18n();
  const item = get(String(id));
  const [tone, setTone] = useState<Tone>("professional");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const generate = useGenerateCoverLetter();

  if (!item) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background, justifyContent: "center" }}>
        <EmptyState
          title={t.preview.notFound}
          description={t.preview.notFoundDesc}
          action={<Button label={t.preview.goBack} variant="secondary" onPress={() => router.back()} />}
        />
      </View>
    );
  }

  const onGenerate = async () => {
    if (!item.jobOffer) return;
    const res = await generate.mutateAsync({
      data: {
        profile: item.cv,
        jobOffer: item.jobOffer,
        ...(item.companyName ? { companyName: item.companyName } : {}),
        ...(item.jobTitle ? { roleTitle: item.jobTitle } : {}),
        language: lang,
        tone,
      },
    });
    update(item.id, { coverLetter: res.letter });
  };

  const onCopy = async () => {
    if (!item.coverLetter) return;
    await Clipboard.setStringAsync(item.coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const onExport = async () => {
    if (!item.coverLetter) return;
    const html = renderCoverLetterHtml({
      identity: item.cv.identity,
      letter: item.coverLetter,
      ...(item.companyName ? { companyName: item.companyName } : {}),
    });
    try {
      setExporting(true);
      if (Platform.OS === "web") {
        const w = typeof window !== "undefined" ? window.open("", "_blank") : null;
        if (w) {
          w.document.write(html);
          w.document.close();
          setTimeout(() => w.print(), 400);
        }
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: t.coverLetter.title,
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert(t.preview.saved, uri);
      }
    } catch (e) {
      Alert.alert(t.preview.exportFailed, String((e as Error).message ?? e));
    } finally {
      setExporting(false);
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
        gap: 14,
      }}
    >
      <View>
        <Eyebrow>{t.coverLetter.eyebrow}</Eyebrow>
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: c.foreground,
            letterSpacing: -0.4,
            marginTop: 4,
          }}
        >
          {t.coverLetter.title}
        </Text>
      </View>

      {!item.jobOffer ? (
        <Card>
          <Text style={{ color: c.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13.5 }}>
            {t.coverLetter.jobOfferRequired}
          </Text>
        </Card>
      ) : (
        <>
          <Card style={{ gap: 10 }}>
            <Input
              label={t.preview.companyName}
              value={item.companyName ?? ""}
              onChangeText={(v) => update(item.id, { companyName: v })}
            />
            <View>
              <Text
                style={{
                  color: c.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  marginBottom: 6,
                }}
              >
                {t.generate.toneHeader}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {TONE_IDS.map((id2) => (
                  <Chip
                    key={id2}
                    label={t.generate.tones[id2]}
                    selected={tone === id2}
                    onPress={() => setTone(id2)}
                  />
                ))}
              </View>
            </View>
            <Button
              label={
                generate.isPending
                  ? t.common.generating
                  : item.coverLetter
                    ? t.coverLetter.regenerate
                    : t.coverLetter.generate
              }
              loading={generate.isPending}
              onPress={onGenerate}
              icon={<Feather name="zap" color={c.primaryForeground} size={16} />}
            />
            {generate.error ? (
              <Text style={{ color: c.destructive, fontSize: 13 }}>
                {t.common.somethingWrong}
              </Text>
            ) : null}
          </Card>

          {item.coverLetter ? (
            <>
              <Card>
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 14,
                    lineHeight: 22,
                    color: c.foreground,
                  }}
                >
                  {item.coverLetter}
                </Text>
              </Card>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Pressable
                  onPress={onCopy}
                  style={({ pressed }) => ({
                    flex: 1,
                    backgroundColor: c.secondary,
                    borderColor: c.border,
                    borderWidth: 1,
                    borderRadius: c.radius,
                    paddingVertical: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <Feather name={copied ? "check" : "copy"} size={16} color={c.secondaryForeground} />
                  <Text
                    style={{
                      color: c.secondaryForeground,
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 14,
                    }}
                  >
                    {copied ? t.common.copied : t.coverLetter.copy}
                  </Text>
                </Pressable>
                <Button
                  label={exporting ? t.common.exporting : t.coverLetter.exportPdf}
                  loading={exporting}
                  onPress={onExport}
                  style={{ flex: 1.2 }}
                  icon={<Feather name="download" color={c.primaryForeground} size={16} />}
                />
              </View>
            </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
