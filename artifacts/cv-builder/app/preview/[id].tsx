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

import { Button, Card, Chip, EmptyState, Eyebrow } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { renderCvHtml, TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/lib/types";
import { useHistory } from "@/store/history";

export default function PreviewScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, update, remove } = useHistory();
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
          title="CV not found"
          description="It may have been deleted."
          action={
            <Button label="Go back" variant="secondary" onPress={() => router.back()} />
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
          dialogTitle: "Share your CV",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("Saved", `PDF saved to ${uri}`);
      }
    } catch (e) {
      Alert.alert("Export failed", String((e as Error).message ?? e));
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
      if (typeof window !== "undefined" && window.confirm("Delete this CV?")) action();
    } else {
      Alert.alert("Delete CV?", "This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: action },
      ]);
    }
  };

  const setTemplate = (t: TemplateId) => update(item.id, { template: t });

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
          <Eyebrow>Preview</Eyebrow>
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              color: c.foreground,
              letterSpacing: -0.4,
              marginTop: 4,
            }}
          >
            {item.cv.identity.fullName || "Untitled"}
          </Text>
          <Text
            style={{
              color: c.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              marginTop: 2,
            }}
          >
            {new Date(item.createdAt).toLocaleString()}
            {item.jobTitle ? ` · ${item.jobTitle}` : ""}
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {TEMPLATES.map((t) => (
            <Chip
              key={t.id}
              label={t.name}
              selected={item.template === t.id}
              onPress={() => setTemplate(t.id)}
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

        <Card style={{ gap: 6 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              color: c.foreground,
              fontSize: 14,
            }}
          >
            Summary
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

        {item.cv.skills.length ? (
          <Card style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                color: c.foreground,
                fontSize: 14,
              }}
            >
              Skills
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
            Delete this CV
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
          label="Edit profile"
          variant="secondary"
          onPress={() => router.push("/profile")}
          style={{ flex: 1 }}
          icon={<Feather name="edit-2" color={c.secondaryForeground} size={16} />}
        />
        <Button
          label={exporting ? "Exporting…" : "Export PDF"}
          loading={exporting}
          onPress={onExport}
          style={{ flex: 1.2 }}
          icon={<Feather name="download" color={c.primaryForeground} size={16} />}
        />
      </View>
    </View>
  );
}
