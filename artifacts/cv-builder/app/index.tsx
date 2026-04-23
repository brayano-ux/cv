import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Link, useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LanguageToggle } from "@/components/LanguageToggle";
import { Button, Card, EmptyState, Eyebrow } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templates";
import { useHistory } from "@/store/history";
import { useProfile } from "@/store/profile";

export default function Home() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const { items } = useHistory();
  const { t, lang } = useI18n();

  const profileComplete =
    !!profile.identity.fullName &&
    (profile.experience.length > 0 || profile.education.length > 0);

  const stats = [
    { label: t.home.experiences, value: profile.experience.length },
    { label: t.home.skills, value: profile.skills.length },
    { label: t.home.generated, value: items.length },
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
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Eyebrow>{t.home.eyebrow}</Eyebrow>
          <Text
            style={{
              color: c.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 30,
              letterSpacing: -0.6,
              lineHeight: 34,
            }}
          >
            {t.home.title}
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
            {t.home.subtitle}
          </Text>
        </View>
        <View style={{ marginTop: 4 }}>
          <LanguageToggle />
        </View>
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
          <Eyebrow>
            {profileComplete ? t.home.readyEyebrow : t.home.step1Eyebrow}
          </Eyebrow>
          <Text
            style={{
              color: c.primaryForeground,
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              letterSpacing: -0.4,
              lineHeight: 26,
            }}
          >
            {profileComplete ? t.home.readyTitle : t.home.step1Title}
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
            {profileComplete ? t.home.readyDesc : t.home.step1Desc}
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
              {profileComplete ? t.home.generateNow : t.home.buildProfile}
            </Text>
          </Pressable>
        </View>
      </Card>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <QuickLink
          href="/profile"
          icon="user"
          label={t.home.profile}
          sub={t.home.profileSub}
        />
        <QuickLink
          href="/import-cv"
          icon="upload"
          label={t.home.importCv}
          sub={t.home.importCvSub}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <QuickLink
          href="/history"
          icon="clock"
          label={t.home.history}
          sub={t.home.historySub(items.length)}
        />
        <QuickLink
          href="/tracker"
          icon="briefcase"
          label={t.home.tracker}
          sub={t.home.trackerSub}
        />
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
          {t.home.templates}
        </Text>
        <View style={{ gap: 10 }}>
          {TEMPLATES.map((tpl) => (
            <Card
              key={tpl.id}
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
            </Card>
          ))}
        </View>
      </View>

      {items.length === 0 ? (
        <EmptyState title={t.home.noCvs} description={t.home.noCvsDesc} />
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
            {t.home.recent}
          </Text>
          <View style={{ gap: 10 }}>
            {items.slice(0, 3).map((it) => {
              const tpl = TEMPLATES.find((x) => x.id === it.template);
              return (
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
                      {it.cv.title || it.cv.identity.fullName || "—"}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 12.5,
                        color: c.mutedForeground,
                        marginTop: 2,
                      }}
                    >
                      {new Date(it.createdAt).toLocaleString(lang)} ·{" "}
                      {tpl ? (lang === "fr" ? tpl.nameFr : tpl.nameEn) : it.template}
                    </Text>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Button
        label={t.home.newCv}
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
          {t.home.completeProfileFirst}
        </Text>
      ) : null}
    </ScrollView>
  );
}

function QuickLink({
  href,
  icon,
  label,
  sub,
}: {
  href: any;
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sub: string;
}) {
  const c = useColors();
  return (
    <Link href={href} asChild>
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
        <Feather name={icon} size={20} color={c.primary} />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 15,
            color: c.foreground,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: c.mutedForeground,
          }}
        >
          {sub}
        </Text>
      </Pressable>
    </Link>
  );
}
