import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Card, Chip, EmptyState, Eyebrow } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "@/lib/types";
import { useHistory } from "@/store/history";

const STATUS_COLOR: Record<ApplicationStatus, string> = {
  draft: "#6b6755",
  sent: "#0f3460",
  interview: "#c9a25a",
  offer: "#0c8a4a",
  rejected: "#b91c1c",
};

export default function TrackerScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items } = useHistory();
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");

  const counts = useMemo(() => {
    const by: Record<string, number> = {};
    for (const i of items) by[i.status ?? "draft"] = (by[i.status ?? "draft"] ?? 0) + 1;
    return by;
  }, [items]);

  const filtered = filter === "all" ? items : items.filter((i) => (i.status ?? "draft") === filter);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: insets.bottom + 30,
        gap: 14,
      }}
    >
      <View>
        <Eyebrow>{t.tracker.eyebrow}</Eyebrow>
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            color: c.foreground,
            letterSpacing: -0.4,
            marginTop: 4,
          }}
        >
          {t.tracker.title}
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <StatCard label={t.tracker.stats.sent} value={counts.sent ?? 0} />
        <StatCard label={t.tracker.stats.interview} value={counts.interview ?? 0} />
        <StatCard label={t.tracker.stats.offer} value={counts.offer ?? 0} />
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        <Chip
          label={t.tracker.filterAll}
          selected={filter === "all"}
          onPress={() => setFilter("all")}
        />
        {APPLICATION_STATUSES.map((s) => (
          <Chip
            key={s}
            label={`${t.tracker.statuses[s]}${counts[s] ? ` · ${counts[s]}` : ""}`}
            selected={filter === s}
            onPress={() => setFilter(s)}
          />
        ))}
      </View>

      {filtered.length === 0 ? (
        <EmptyState title={t.tracker.empty} description={t.tracker.emptyDesc} />
      ) : (
        <View style={{ gap: 10 }}>
          {filtered.map((it) => {
            const status = it.status ?? "draft";
            return (
              <Pressable
                key={it.id}
                onPress={() => router.push(`/preview/${it.id}`)}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 6,
                      alignSelf: "stretch",
                      borderRadius: 3,
                      backgroundColor: STATUS_COLOR[status],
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
                      {it.companyName || it.jobTitle || it.cv.identity.fullName || "—"}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 12.5,
                        color: c.mutedForeground,
                      }}
                      numberOfLines={1}
                    >
                      {it.cv.title || ""}
                      {it.cv.title && it.appliedAt ? " · " : ""}
                      {it.appliedAt
                        ? new Date(it.appliedAt).toLocaleDateString(lang)
                        : new Date(it.createdAt).toLocaleDateString(lang)}
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: STATUS_COLOR[status] + "22",
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 999,
                    }}
                  >
                    <Text
                      style={{
                        color: STATUS_COLOR[status],
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 11,
                        textTransform: "uppercase",
                        letterSpacing: 0.8,
                      }}
                    >
                      {t.tracker.statuses[status]}
                    </Text>
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  const c = useColors();
  return (
    <Card style={{ flex: 1, padding: 14, gap: 4 }}>
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          fontSize: 22,
          color: c.foreground,
          letterSpacing: -0.4,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: "Inter_500Medium",
          fontSize: 11,
          color: c.mutedForeground,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {label}
      </Text>
    </Card>
  );
}
