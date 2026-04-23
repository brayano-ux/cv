import { Feather } from "@expo/vector-icons";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import WebView from "react-native-webview";

import { Button, Card, Chip, EmptyState, Eyebrow, Input } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import { renderCvHtml, TEMPLATES } from "@/lib/templates";
import { APPLICATION_STATUSES, type ApplicationStatus, type TemplateId } from "@/lib/types";
import { useHistory } from "@/store/history";

export default function PreviewScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, update, remove } = useHistory();
  const { t, lang } = useI18n();
  const item = get(String(id));
  const [exporting, setExporting] = useState(false);

  const html = useMemo(
    () => (item ? renderCvHtml(item.cv, item.template) : ""),
    [item],
  );

  if (!item) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: c.background,
          justifyContent: "center",
        }}
      >
        <EmptyState
          title={t.preview.notFound}
          description={t.preview.notFoundDesc}
          action={
            <Button
              label={t.preview.goBack}
              variant="secondary"
              onPress={() => router.back()}
            />
          }
        />
      </View>
    );
  }

  const onExport = async () => {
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
          dialogTitle: t.preview.exportPdf,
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

  const onDelete = () => {
    const action = () => {
      remove(item.id);
      router.back();
    };
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm(t.preview.deleteConfirmTitle))
        action();
    } else {
      Alert.alert(t.preview.deleteConfirmTitle, t.preview.deleteConfirmDesc, [
        { text: t.common.cancel, style: "cancel" },
        { text: t.common.delete, style: "destructive", onPress: action },
      ]);
    }
  };

  const setTemplate = (tpl: TemplateId) => update(item.id, { template: tpl });
  const setStatus = (s: ApplicationStatus) =>
    update(item.id, {
      status: s,
      ...(s === "sent" && !item.appliedAt ? { appliedAt: Date.now() } : {}),
    });

  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + webBottom + 140,
          gap: 12,
        }}
      >
        <View>
          <Eyebrow>{t.preview.eyebrow}</Eyebrow>
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              color: c.foreground,
              letterSpacing: -0.4,
              marginTop: 4,
            }}
          >
            {item.cv.identity.fullName || "—"}
          </Text>
          <Text
            style={{
              color: c.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              marginTop: 2,
            }}
          >
            {new Date(item.createdAt).toLocaleString(lang)}
            {item.jobTitle ? ` · ${item.jobTitle}` : ""}
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {TEMPLATES.map((tpl) => (
            <Chip
              key={tpl.id}
              label={lang === "fr" ? tpl.nameFr : tpl.nameEn}
              selected={item.template === tpl.id}
              onPress={() => setTemplate(tpl.id)}
            />
          ))}
        </View>

        <Card style={{ padding: 0, overflow: "hidden", height: 560 }}>
          {Platform.OS === "web" ? (
            <iframe
              srcDoc={html}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
                background: "#fff",
              }}
              title="CV preview"
            />
          ) : (
            <WebView
              originWhitelist={["*"]}
              source={{ html }}
              style={{ flex: 1, backgroundColor: "#fff" }}
            />
          )}
        </Card>

        <Card style={{ gap: 10 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              color: c.foreground,
              fontSize: 14,
            }}
          >
            {t.preview.tracking}
          </Text>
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
              {t.preview.status}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {APPLICATION_STATUSES.map((s) => (
                <Chip
                  key={s}
                  label={t.tracker.statuses[s]}
                  selected={(item.status ?? "draft") === s}
                  onPress={() => setStatus(s)}
                />
              ))}
            </View>
          </View>
          <Input
            label={t.preview.notes}
            value={item.notes ?? ""}
            onChangeText={(v) => update(item.id, { notes: v })}
            multiline
            placeholder={t.preview.notesPlaceholder}
            style={{ minHeight: 60, textAlignVertical: "top" }}
          />
        </Card>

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
                color: c.foreground,
                fontSize: 14,
              }}
            >
              {t.preview.coverLetter}
            </Text>
            <Pressable
              onPress={() => router.push(`/cover-letter/${item.id}`)}
              hitSlop={6}
            >
              <Text
                style={{
                  color: c.primary,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                }}
              >
                {item.coverLetter
                  ? t.preview.regenerateCoverLetter
                  : t.preview.generateCoverLetter}{" "}
                →
              </Text>
            </Pressable>
          </View>
          {item.coverLetter ? (
            <Text
              style={{
                color: c.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                lineHeight: 19,
              }}
              numberOfLines={4}
            >
              {item.coverLetter}
            </Text>
          ) : (
            <Text
              style={{
                color: c.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 13,
              }}
            >
              {item.jobOffer
                ? t.coverLetter.empty
                : t.coverLetter.jobOfferRequired}
            </Text>
          )}
        </Card>

        {item.cv.summary ? (
          <Card style={{ gap: 6 }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                color: c.foreground,
                fontSize: 14,
              }}
            >
              {t.preview.summary}
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                color: c.mutedForeground,
                fontSize: 13.5,
                lineHeight: 19,
              }}
            >
              {item.cv.summary}
            </Text>
          </Card>
        ) : null}

        {item.cv.skills.length ? (
          <Card style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                color: c.foreground,
                fontSize: 14,
              }}
            >
              {t.preview.skills}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {item.cv.skills.map((s, i) => (
                <Chip key={`${s}-${i}`} label={s} />
              ))}
            </View>
          </Card>
        ) : null}

        <Pressable
          onPress={onDelete}
          style={({ pressed }) => ({
            alignSelf: "center",
            marginTop: 6,
            opacity: pressed ? 0.7 : 1,
            flexDirection: "row",
            gap: 6,
            alignItems: "center",
          })}
        >
          <Feather name="trash-2" color={c.destructive} size={14} />
          <Text
            style={{
              color: c.destructive,
              fontFamily: "Inter_500Medium",
              fontSize: 13,
            }}
          >
            {t.preview.deleteCv}
          </Text>
        </Pressable>
      </ScrollView>

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + webBottom + 12,
          backgroundColor: c.background,
          borderTopColor: c.border,
          borderTopWidth: 1,
          flexDirection: "row",
          gap: 10,
        }}
      >
        <Button
          label={t.preview.editProfile}
          variant="secondary"
          onPress={() => router.push("/profile")}
          style={{ flex: 1 }}
          icon={<Feather name="edit-2" color={c.secondaryForeground} size={16} />}
        />
        <Button
          label={exporting ? t.common.exporting : t.preview.exportPdf}
          loading={exporting}
          onPress={onExport}
          style={{ flex: 1.2 }}
          icon={<Feather name="download" color={c.primaryForeground} size={16} />}
        />
      </View>
    </View>
  );
}
