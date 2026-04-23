import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Card, Eyebrow, Input, SectionHeader } from "@/components/ui";
import { SkillsEditor } from "@/components/SkillsEditor";
import { useColors } from "@/hooks/useColors";
import type { Certification, Cv, Education, Experience, Project } from "@/lib/types";
import { useProfile } from "@/store/profile";

export default function ProfileScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, patchProfile, resetProfile } = useProfile();

  const setIdentity = (k: keyof Cv["identity"], v: string) =>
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
      <Eyebrow>Identity</Eyebrow>
      <Card style={{ gap: 10 }}>
        <Input
          label="Full name"
          value={profile.identity.fullName}
          onChangeText={(v) => setIdentity("fullName", v)}
          placeholder="Jane Doe"
        />
        <Input
          label="Professional title"
          value={profile.title}
          onChangeText={(v) => patchProfile({ title: v })}
          placeholder="Senior Product Designer"
        />
        <Input
          label="Email"
          value={profile.identity.email}
          onChangeText={(v) => setIdentity("email", v)}
          placeholder="jane@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input
          label="Phone"
          value={profile.identity.phone}
          onChangeText={(v) => setIdentity("phone", v)}
          placeholder="+33 6 00 00 00 00"
          keyboardType="phone-pad"
        />
        <Input
          label="Location"
          value={profile.identity.location}
          onChangeText={(v) => setIdentity("location", v)}
          placeholder="Paris, France"
        />
      </Card>

      <SectionHeader title="Summary" />
      <Card>
        <Input
          label="Professional summary"
          value={profile.summary}
          onChangeText={(v) => patchProfile({ summary: v })}
          placeholder="A short paragraph about your experience and what drives you."
          multiline
          style={{ minHeight: 96, textAlignVertical: "top" }}
        />
      </Card>

      <SectionHeader title="Skills" />
      <Card>
        <SkillsEditor
          values={profile.skills}
          onChange={(v) => patchProfile({ skills: v })}
        />
      </Card>

      <SectionHeader title="Languages" />
      <Card>
        <SkillsEditor
          values={profile.languages}
          onChange={(v) => patchProfile({ languages: v })}
          placeholder="e.g. French (native)"
        />
      </Card>

      <SectionHeader
        title="Experience"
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
            title={`Experience ${i + 1}`}
            onDelete={() =>
              patchProfile({
                experience: profile.experience.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label="Role"
            value={e.title}
            onChangeText={(v) => updateExperience(i, { title: v })}
          />
          <Input
            label="Company"
            value={e.company}
            onChangeText={(v) => updateExperience(i, { company: v })}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label="From"
                value={e.startDate}
                onChangeText={(v) => updateExperience(i, { startDate: v })}
                placeholder="Jan 2022"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="To"
                value={e.endDate}
                onChangeText={(v) => updateExperience(i, { endDate: v })}
                placeholder="Present"
              />
            </View>
          </View>
          <Input
            label="Highlights (one per line)"
            value={e.bullets.map((b) => `- ${b}`).join("\n")}
            onChangeText={(v) => updateExperienceBullets(i, v)}
            multiline
            style={{ minHeight: 110, textAlignVertical: "top" }}
            placeholder={"- Led a team of 5 engineers\n- Shipped X improving Y by 30%"}
          />
        </Card>
      ))}

      <SectionHeader
        title="Education"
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
            title={`Education ${i + 1}`}
            onDelete={() =>
              patchProfile({
                education: profile.education.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label="Degree"
            value={e.degree}
            onChangeText={(v) => updateEducation(i, { degree: v })}
          />
          <Input
            label="Institution"
            value={e.institution}
            onChangeText={(v) => updateEducation(i, { institution: v })}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label="From"
                value={e.startDate}
                onChangeText={(v) => updateEducation(i, { startDate: v })}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="To"
                value={e.endDate}
                onChangeText={(v) => updateEducation(i, { endDate: v })}
              />
            </View>
          </View>
          <Input
            label="Details"
            value={e.details}
            onChangeText={(v) => updateEducation(i, { details: v })}
            multiline
            style={{ minHeight: 60, textAlignVertical: "top" }}
          />
        </Card>
      ))}

      <SectionHeader
        title="Projects"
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
            title={`Project ${i + 1}`}
            onDelete={() =>
              patchProfile({
                projects: profile.projects.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label="Name"
            value={p.name}
            onChangeText={(v) => updateProject(i, { name: v })}
          />
          <Input
            label="Description"
            value={p.description}
            onChangeText={(v) => updateProject(i, { description: v })}
            multiline
            style={{ minHeight: 60, textAlignVertical: "top" }}
          />
          <Input
            label="Link (optional)"
            value={p.link}
            onChangeText={(v) => updateProject(i, { link: v })}
            autoCapitalize="none"
            keyboardType="url"
          />
        </Card>
      ))}

      <SectionHeader
        title="Certifications"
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
            title={`Certification ${i + 1}`}
            onDelete={() =>
              patchProfile({
                certifications: profile.certifications.filter((_, x) => x !== i),
              })
            }
          />
          <Input
            label="Name"
            value={c2.name}
            onChangeText={(v) => updateCert(i, { name: v })}
          />
          <Input
            label="Issuer"
            value={c2.issuer}
            onChangeText={(v) => updateCert(i, { issuer: v })}
          />
          <Input
            label="Year"
            value={c2.year}
            onChangeText={(v) => updateCert(i, { year: v })}
          />
        </Card>
      ))}

      <View style={{ height: 8 }} />
      <Button
        label="Continue to generation"
        onPress={() => router.push("/generate")}
        icon={<Feather name="arrow-right" color={c.primaryForeground} size={18} />}
      />
      <Button
        label="Reset profile"
        variant="ghost"
        onPress={() => {
          const confirmAndReset = () => resetProfile();
          if (Platform.OS === "web") {
            if (typeof window !== "undefined" && window.confirm("Reset all profile data?")) {
              confirmAndReset();
            }
          } else {
            Alert.alert("Reset profile?", "This clears all your data on this device.", [
              { text: "Cancel", style: "cancel" },
              { text: "Reset", style: "destructive", onPress: confirmAndReset },
            ]);
          }
        }}
      />
    </KeyboardAwareScrollView>
  );
}

function AddButton({ onPress }: { onPress: () => void }) {
  const c = useColors();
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
        Add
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
