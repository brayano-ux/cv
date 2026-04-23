import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PhotoPicker } from "@/components/PhotoPicker";
import { SkillsEditor } from "@/components/SkillsEditor";
import { Button, Card, Eyebrow, Input, SectionHeader } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useI18n } from "@/lib/i18n";
import type { Certification, Cv, Education, Experience, Project } from "@/lib/types";
import { useProfile } from "@/store/profile";

export default function ProfileScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, patchProfile, resetProfile } = useProfile();
  const { t } = useI18n();

  const setIdentity = (k: keyof Cv["identity"], v: string | undefined) =>
    patchProfile({ identity: { ...profile.identity, [k]: v } });

  const updateExperience = (i: number, patch: Partial<Experience>) => {
    const next = [...profile.experience];
    next[i] = { ...next[i], ...patch };
    patchProfile({ experience: next });
  };
  const updateExperienceBullets = (i: number, raw: string) => {
    updateExperience(i, {
      bullets: raw
        .split("\n")
        .map((s) => s.replace(/^[-•]\s*/, "").trim())
        .filter(Boolean),
    });
  };

  const updateEducation = (i: number, patch: Partial<Education>) => {
    const next = [...profile.education];
    next[i] = { ...next[i], ...patch };
    patchProfile({ education: next });
  };

  const updateProject = (i: number, patch: Partial<Project>) => {
    const next = [...profile.projects];
    next[i] = { ...next[i], ...patch };
    patchProfile({ projects: next });
  };

  const updateCert = (i: number, patch: Partial<Certification>) => {
    const next = [...profile.certifications];
    next[i] = { ...next[i], ...patch };
    patchProfile({ certifications: next });
  };

  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <KeyboardAwareScrollView
      bottomOffset={20}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingBottom: insets.bottom + webBottom + 40,
        paddingTop: 8,
        gap: 12,
      }}
    >
      <Eyebrow>{t.profile.identityEyebrow}</Eyebrow>
      <Card style={{ gap: 12 }}>
        <PhotoPicker
          value={profile.identity.photo}
          onChange={(v) => setIdentity("photo", v)}
        />
        <View style={{ height: 4 }} />
        <Input
          label={t.profile.fullName}
          value={profile.identity.fullName}
          onChangeText={(v) => setIdentity("fullName", v)}
          placeholder="Jane Doe"
        />
        <Input
          label={t.profile.title}
          value={profile.title}
          onChangeText={(v) => patchProfile({ title: v })}
          placeholder="Senior Product Designer"
        />
        <Input
          label={t.profile.email}
          value={profile.identity.email}
          onChangeText={(v) => setIdentity("email", v)}
          placeholder="jane@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input
          label={t.profile.phone}
          value={profile.identity.phone}
          onChangeText={(v) => setIdentity("phone", v)}
          placeholder="+33 6 00 00 00 00"
          keyboardType="phone-pad"
        />
        <Input
          label={t.profile.location}
          value={profile.identity.location}
          onChangeText={(v) => setIdentity("location", v)}
          placeholder="Paris, France"
        />
      </Card>

      <SectionHeader title={t.profile.summary} />
      <Card>
        <Input
          label={t.profile.summaryLabel}
          value={profile.summary}
          onChangeText={(v) => patchProfile({ summary: v })}
          placeholder={t.profile.summaryPlaceholder}
          multiline
          style={{ minHeight: 96, textAlignVertical: "top" }}
        />
      </Card>

      <SectionHeader title={t.profile.skills} />
      <Card>
        <SkillsEditor
          values={profile.skills}
          onChange={(v) => patchProfile({ skills: v })}
          placeholder={t.profile.skillPlaceholder}
        />
      </Card>

      <SectionHeader title={t.profile.languages} />
      <Card>
        <SkillsEditor
          values={profile.languages}
          onChange={(v) => patchProfile({ languages: v })}
          placeholder={t.profile.languagePlaceholder}
        />
      </Card>

      <SectionHeader
        title={t.profile.experience}
        action={
          <AddButton
            onPress={() =>
              patchProfile({
                experience: [
                  ...profile.experience,
                  {
                    title: "",
                    company: "",
                    startDate: "",
                    endDate: "",
                    bullets: [],
                  },
                ],
              })
            }
          />
        }
      />
      {profile.experience.map((e, i) => (
        <Card key={`exp-${i}`} style={{ gap: 10 }}>
          <RowHeader
            title={t.profile.experienceN(i + 1)}
            onDelete={() =>
              patchProfile({
                experience: profile.experience.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label={t.profile.role}
            value={e.title}
            onChangeText={(v) => updateExperience(i, { title: v })}
          />
          <Input
            label={t.profile.company}
            value={e.company}
            onChangeText={(v) => updateExperience(i, { company: v })}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label={t.common.from}
                value={e.startDate}
                onChangeText={(v) => updateExperience(i, { startDate: v })}
                placeholder="Jan 2022"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label={t.common.to}
                value={e.endDate}
                onChangeText={(v) => updateExperience(i, { endDate: v })}
                placeholder={t.common.present}
              />
            </View>
          </View>
          <Input
            label={t.profile.highlights}
            value={e.bullets.map((b) => `- ${b}`).join("\n")}
            onChangeText={(v) => updateExperienceBullets(i, v)}
            multiline
            style={{ minHeight: 110, textAlignVertical: "top" }}
            placeholder={t.profile.highlightsPlaceholder}
          />
        </Card>
      ))}

      <SectionHeader
        title={t.profile.education}
        action={
          <AddButton
            onPress={() =>
              patchProfile({
                education: [
                  ...profile.education,
                  {
                    degree: "",
                    institution: "",
                    startDate: "",
                    endDate: "",
                    details: "",
                  },
                ],
              })
            }
          />
        }
      />
      {profile.education.map((e, i) => (
        <Card key={`edu-${i}`} style={{ gap: 10 }}>
          <RowHeader
            title={t.profile.educationN(i + 1)}
            onDelete={() =>
              patchProfile({
                education: profile.education.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label={t.profile.degree}
            value={e.degree}
            onChangeText={(v) => updateEducation(i, { degree: v })}
          />
          <Input
            label={t.profile.institution}
            value={e.institution}
            onChangeText={(v) => updateEducation(i, { institution: v })}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label={t.common.from}
                value={e.startDate}
                onChangeText={(v) => updateEducation(i, { startDate: v })}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label={t.common.to}
                value={e.endDate}
                onChangeText={(v) => updateEducation(i, { endDate: v })}
              />
            </View>
          </View>
          <Input
            label={t.profile.details}
            value={e.details}
            onChangeText={(v) => updateEducation(i, { details: v })}
            multiline
            style={{ minHeight: 60, textAlignVertical: "top" }}
          />
        </Card>
      ))}

      <SectionHeader
        title={t.profile.projects}
        action={
          <AddButton
            onPress={() =>
              patchProfile({
                projects: [
                  ...profile.projects,
                  { name: "", description: "", link: "" },
                ],
              })
            }
          />
        }
      />
      {profile.projects.map((p, i) => (
        <Card key={`pj-${i}`} style={{ gap: 10 }}>
          <RowHeader
            title={t.profile.projectN(i + 1)}
            onDelete={() =>
              patchProfile({
                projects: profile.projects.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label={t.profile.name}
            value={p.name}
            onChangeText={(v) => updateProject(i, { name: v })}
          />
          <Input
            label={t.profile.description}
            value={p.description}
            onChangeText={(v) => updateProject(i, { description: v })}
            multiline
            style={{ minHeight: 60, textAlignVertical: "top" }}
          />
          <Input
            label={t.profile.link}
            value={p.link}
            onChangeText={(v) => updateProject(i, { link: v })}
            autoCapitalize="none"
            keyboardType="url"
          />
        </Card>
      ))}

      <SectionHeader
        title={t.profile.certifications}
        action={
          <AddButton
            onPress={() =>
              patchProfile({
                certifications: [
                  ...profile.certifications,
                  { name: "", issuer: "", year: "" },
                ],
              })
            }
          />
        }
      />
      {profile.certifications.map((c2, i) => (
        <Card key={`cert-${i}`} style={{ gap: 10 }}>
          <RowHeader
            title={t.profile.certificationN(i + 1)}
            onDelete={() =>
              patchProfile({
                certifications: profile.certifications.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label={t.profile.certName}
            value={c2.name}
            onChangeText={(v) => updateCert(i, { name: v })}
          />
          <Input
            label={t.profile.issuer}
            value={c2.issuer}
            onChangeText={(v) => updateCert(i, { issuer: v })}
          />
          <Input
            label={t.profile.year}
            value={c2.year}
            onChangeText={(v) => updateCert(i, { year: v })}
          />
        </Card>
      ))}

      <View style={{ height: 8 }} />
      <Button
        label={t.profile.continueGen}
        onPress={() => router.push("/generate")}
        icon={<Feather name="arrow-right" color={c.primaryForeground} size={18} />}
      />
      <Button
        label={t.common.reset}
        variant="ghost"
        onPress={() => {
          if (Platform.OS === "web") {
            if (typeof window !== "undefined" && window.confirm(t.profile.resetTitle))
              resetProfile();
          } else {
            Alert.alert(t.profile.resetTitle, t.profile.resetDesc, [
              { text: t.common.cancel, style: "cancel" },
              { text: t.common.reset, style: "destructive", onPress: resetProfile },
            ]);
          }
        }}
      />
    </KeyboardAwareScrollView>
  );
}

function AddButton({ onPress }: { onPress: () => void }) {
  const c = useColors();
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: c.primary,
        paddingVertical: 7,
        paddingHorizontal: 12,
        borderRadius: 999,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Feather name="plus" color={c.primaryForeground} size={14} />
      <Text
        style={{
          color: c.primaryForeground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
        }}
      >
        {t.common.add}
      </Text>
    </Pressable>
  );
}

function RowHeader({
  title,
  onDelete,
}: {
  title: string;
  onDelete: () => void;
}) {
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text
        style={{
          color: c.mutedForeground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
          textTransform: "uppercase",
          letterSpacing: 1.4,
        }}
      >
        {title}
      </Text>
      <Pressable onPress={onDelete} hitSlop={8}>
        <Feather name="trash-2" color={c.destructive} size={16} />
      </Pressable>
    </View>
  );
}
