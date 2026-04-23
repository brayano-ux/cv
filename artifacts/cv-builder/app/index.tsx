import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Link, useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Card, EmptyState, Eyebrow } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { TEMPLATES } from "@/lib/templates";
import { useHistory } from "@/store/history";
import { useProfile } from "@/store/profile";

export default function Home() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const { items } = useHistory();

  const profileComplete =
    !!profile.identity.fullName &&
    (profile.experience.length > 0 || profile.education.length > 0);

  const stats = [
    { label: "Experiences", value: profile.experience.length },
    { label: "Skills", value: profile.skills.length },
    { label: "Generated", value: items.length },
  ];

  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingTop: insets.top + webTop + 12,
        paddingBottom: insets.bottom + webBottom + 24,
        paddingHorizontal: 20,
        gap: 18,
      }}
    >
      <View style={{ gap: 4 }}>
        <Eyebrow>CV Builder</Eyebrow>
        <Text
          style={{
            color: c.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 30,
            letterSpacing: -0.6,
            lineHeight: 34,
          }}
        >
          Craft a CV that{"\n"}lands the role.
        </Text>
        <Text
          style={{
            color: c.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            lineHeight: 20,
            marginTop: 6,
          }}
        >
          Build your profile once, then tailor it to every job offer with
          intelligent rewriting.
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        {stats.map((s) => (
          <Card
            key={s.label}
            style={{ flex: 1, padding: 14, alignItems: "flex-start", gap: 4 }}
          >
            <Text
              style={{
                color: c.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 24,
                letterSpacing: -0.5,
              }}
            >
              {s.value}
            </Text>
            <Text
              style={{
                color: c.mutedForeground,
                fontFamily: "Inter_500Medium",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              {s.label}
            </Text>
          </Card>
        ))}
      </View>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        <View
          style={{
            backgroundColor: c.primary,
            paddingHorizontal: 20,
            paddingVertical: 22,
            gap: 14,
          }}
        >
          <Eyebrow>{profileComplete ? "Ready to generate" : "Step 1"}</Eyebrow>
          <Text
            style={{
              color: c.primaryForeground,
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              letterSpacing: -0.4,
              lineHeight: 26,
            }}
          >
            {profileComplete
              ? "Tailor your CV to a job offer"
              : "Complete your profile"}
          </Text>
          <Text
            style={{
              color: c.primaryForeground,
              opacity: 0.85,
              fontFamily: "Inter_400Regular",
              fontSize: 13.5,
              lineHeight: 19,
            }}
          >
            {profileComplete
              ? "Paste a job description, choose a template, and we'll rewrite your CV around it — facts intact."
              : "Add your identity, experiences, and skills. We'll never invent anything you didn't write."}
          </Text>
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web")
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push(profileComplete ? "/generate" : "/profile");
            }}
            style={({ pressed }) => ({
              backgroundColor: c.accent,
              borderRadius: c.radius,
              paddingVertical: 13,
              paddingHorizontal: 18,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: pressed ? 0.85 : 1,
              marginTop: 4,
            })}
          >
            <Feather
              name={profileComplete ? "zap" : "user-plus"}
              color={c.accentForeground}
              size={18}
            />
            <Text
              style={{
                color: c.accentForeground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
              }}
            >
              {profileComplete ? "Generate now" : "Build my profile"}
            </Text>
          </Pressable>
        </View>
      </Card>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Link href="/profile" asChild>
          <Pressable
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: c.card,
              borderColor: c.border,
              borderWidth: 1,
              borderRadius: c.radius,
              padding: 16,
              gap: 6,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Feather name="user" size={20} color={c.primary} />
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
                color: c.foreground,
              }}
            >
              Profile
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: c.mutedForeground,
              }}
            >
              Edit your data
            </Text>
          </Pressable>
        </Link>
        <Link href="/history" asChild>
          <Pressable
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: c.card,
              borderColor: c.border,
              borderWidth: 1,
              borderRadius: c.radius,
              padding: 16,
              gap: 6,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Feather name="clock" size={20} color={c.primary} />
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
                color: c.foreground,
              }}
            >
              History
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: c.mutedForeground,
              }}
            >
              {items.length} version{items.length === 1 ? "" : "s"}
            </Text>
          </Pressable>
        </Link>
      </View>

      <View>
        <Text
          style={{
            color: c.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 18,
            marginBottom: 10,
            marginTop: 6,
          }}
        >
          Templates
        </Text>
        <View style={{ gap: 10 }}>
          {TEMPLATES.map((t) => (
            <Card
              key={t.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                padding: 14,
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 60,
                  borderRadius: 6,
                  backgroundColor:
                    t.id === "modernist"
                      ? c.primary
                      : t.id === "executive"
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
                  {t.name}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 12.5,
                    color: c.mutedForeground,
                  }}
                >
                  {t.description}
                </Text>
              </View>
            </Card>
          ))}
        </View>
      </View>

      {items.length === 0 ? (
        <EmptyState
          title="No CVs yet"
          description="Generated CVs will appear here so you can re-use, tweak, or export them anytime."
        />
      ) : (
        <View>
          <Text
            style={{
              color: c.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 18,
              marginBottom: 10,
              marginTop: 6,
            }}
          >
            Recent
          </Text>
          <View style={{ gap: 10 }}>
            {items.slice(0, 3).map((it) => (
              <Pressable
                key={it.id}
                onPress={() => router.push(`/preview/${it.id}`)}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <Card style={{ padding: 14 }}>
                  <Text
                    style={{
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 15,
                      color: c.foreground,
                    }}
                  >
                    {it.cv.title || it.cv.identity.fullName || "Untitled CV"}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_400Regular",
                      fontSize: 12.5,
                      color: c.mutedForeground,
                      marginTop: 2,
                    }}
                  >
                    {new Date(it.createdAt).toLocaleString()} ·{" "}
                    {TEMPLATES.find((t) => t.id === it.template)?.name ??
                      it.template}
                  </Text>
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Button
        label="Start a new CV"
        onPress={() => router.push("/generate")}
        icon={<Feather name="plus" color={c.primaryForeground} size={18} />}
        disabled={!profileComplete}
        style={{ marginTop: 8 }}
      />
      {!profileComplete ? (
        <Text
          style={{
            color: c.mutedForeground,
            fontSize: 12,
            textAlign: "center",
            fontFamily: "Inter_400Regular",
          }}
        >
          Complete your profile to enable generation.
        </Text>
      ) : null}
    </ScrollView>
  );
}
