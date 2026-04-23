import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Platform, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  useAnalyzeJobMatch,
  useGenerateCv,
} from "@workspace/api-client-react";

import { Button, Card, Chip, Eyebrow, Input, SectionHeader } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templates";
import type { Language, TemplateId, Tone } from "@/lib/types";
import { useHistory } from "@/store/history";
import { useProfile } from "@/store/profile";

const LANGS: { id: Language; label: string }[] = [
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
];

const TONE_IDS: Tone[] = ["professional", "impactful", "concise", "friendly"];

const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

export default function GenerateScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const { add } = useHistory();
  const { t, lang } = useI18n();
  const [jobOffer, setJobOffer] = useState("");
  const [language, setLanguage] = useState<Language>(lang);
  const [tone, setTone] = useState<Tone>("professional");
  const [template, setTemplate] = useState<TemplateId>("atelier");
  const [matchData, setMatchData] = useState<{
    score: number;
    strengths: string[];
    gaps: string[];
    keywords: string[];
    recommendation: string;
  } | null>(null);

  const generate = useGenerateCv();
  const analyze = useAnalyzeJobMatch();

  const guessJobTitle = (text: string) => {
    const first = text.split(/\n|\./)[0]?.trim() ?? "";
    return first.length > 60 ? first.slice(0, 57) + "…" : first;
  };

  const onAnalyze = async () => {
    if (!jobOffer.trim()) return;
    const res = await analyze.mutateAsync({
      data: { profile, jobOffer },
    });
    setMatchData(res);
    if (Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const onGenerate = async () => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const cv = await generate.mutateAsync({
      data: {
        profile,
        ...(jobOffer.trim() ? { jobOffer } : {}),
        language,
        tone,
      },
    });
    const id = newId();
    add({
      id,
      createdAt: Date.now(),
      cv,
      template,
      status: "draft",
      ...(jobOffer.trim()
        ? { jobOffer, jobTitle: guessJobTitle(jobOffer) }
        : {}),
    });
    if (Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push(`/preview/${id}`);
  };

  const webBottom = Platform.OS === "web" ? 34 : 0;
  const error = generate.error || analyze.error;

  return (
    <KeyboardAwareScrollView
      bottomOffset={20}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingBottom: insets.bottom + webBottom + 40,
        paddingTop: 8,
        gap: 14,
      }}
    >
      <View>
        <Eyebrow>{t.generate.eyebrow}</Eyebrow>
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            color: c.foreground,
            letterSpacing: -0.4,
            marginTop: 4,
          }}
        >
          {t.generate.title}
        </Text>
        <Text
          style={{
            color: c.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            marginTop: 4,
            lineHeight: 19,
          }}
        >
          {t.generate.subtitle}
        </Text>
      </View>

      <Card>
        <Input
          label={t.generate.jobOfferLabel}
          value={jobOffer}
          onChangeText={setJobOffer}
          multiline
          placeholder={t.generate.jobOfferPlaceholder}
          style={{ minHeight: 140, textAlignVertical: "top" }}
        />
        <View style={{ height: 10 }} />
        <Button
          label={analyze.isPending ? t.common.analysing : t.generate.analyseMatch}
          variant="secondary"
          loading={analyze.isPending}
          disabled={!jobOffer.trim()}
          onPress={onAnalyze}
          icon={<Feather name="target" color={c.secondaryForeground} size={16} />}
        />
      </Card>

      {matchData ? (
        <Card style={{ gap: 10 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
                color: c.foreground,
              }}
            >
              {t.generate.matchScore}
            </Text>
            <Text
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 26,
                color:
                  matchData.score >= 70
                    ? "#0c8a4a"
                    : matchData.score >= 40
                      ? c.accent
                      : c.destructive,
              }}
            >
              {matchData.score}%
            </Text>
          </View>
          {matchData.strengths.length ? (
            <Bullets title={t.generate.strengths} items={matchData.strengths} />
          ) : null}
          {matchData.gaps.length ? (
            <Bullets title={t.generate.gaps} items={matchData.gaps} />
          ) : null}
          {matchData.keywords.length ? (
            <View>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 12,
                  color: c.mutedForeground,
                  textTransform: "uppercase",
                  letterSpacing: 1.4,
                  marginBottom: 6,
                  marginTop: 6,
                }}
              >
                {t.generate.keywords}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {matchData.keywords.map((k, i) => (
                  <Chip key={`${k}-${i}`} label={k} />
                ))}
              </View>
            </View>
          ) : null}
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 13,
              fontStyle: "italic",
              color: c.mutedForeground,
              marginTop: 4,
            }}
          >
            {matchData.recommendation}
          </Text>
        </Card>
      ) : null}

      <SectionHeader title={t.generate.languageHeader} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        {LANGS.map((l) => (
          <Chip
            key={l.id}
            label={l.label}
            selected={language === l.id}
            onPress={() => setLanguage(l.id)}
          />
        ))}
      </View>

      <SectionHeader title={t.generate.toneHeader} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {TONE_IDS.map((id) => (
          <Chip
            key={id}
            label={t.generate.tones[id]}
            selected={tone === id}
            onPress={() => setTone(id)}
          />
        ))}
      </View>

      <SectionHeader title={t.generate.templateHeader} />
      <View style={{ gap: 10 }}>
        {TEMPLATES.map((tpl) => {
          const selected = template === tpl.id;
          return (
            <Card
              key={tpl.id}
              style={{
                flexDirection: "row",
                gap: 14,
                alignItems: "center",
                borderColor: selected ? c.primary : c.border,
                borderWidth: selected ? 2 : 1,
                padding: 14,
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 60,
                  borderRadius: 6,
                  backgroundColor:
                    tpl.id === "modernist"
                      ? c.primary
                      : tpl.id === "executive"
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
                >
                  {lang === "fr" ? tpl.nameFr : tpl.nameEn}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 12.5,
                    color: c.mutedForeground,
                  }}
                >
                  {lang === "fr" ? tpl.descFr : tpl.descEn}
                </Text>
              </View>
              <Button
                label={selected ? t.generate.selected : t.generate.use}
                variant={selected ? "primary" : "secondary"}
                onPress={() => setTemplate(tpl.id)}
                style={{ paddingHorizontal: 14, paddingVertical: 9 }}
              />
            </Card>
          );
        })}
      </View>

      {error ? (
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

      <View style={{ height: 8 }} />
      <Button
        label={generate.isPending ? t.common.generating : t.generate.generate}
        loading={generate.isPending}
        onPress={onGenerate}
        icon={<Feather name="zap" color={c.primaryForeground} size={18} />}
      />
    </KeyboardAwareScrollView>
  );
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  const c = useColors();
  return (
    <View>
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
          color: c.mutedForeground,
          textTransform: "uppercase",
          letterSpacing: 1.4,
          marginBottom: 6,
          marginTop: 6,
        }}
      >
        {title}
      </Text>
      {items.map((s, i) => (
        <Text
          key={i}
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: c.foreground,
            lineHeight: 19,
          }}
        >
          • {s}
        </Text>
      ))}
    </View>
  );
}
