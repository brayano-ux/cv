import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { Chip } from "./ui";
import { useColors } from "@/hooks/useColors";

export function SkillsEditor({
  values,
  onChange,
  placeholder = "Add a skill",
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const c = useColors();
  const [draft, setDraft] = useState("");

  const commit = () => {
    const v = draft.trim();
    if (!v) return;
    if (!values.includes(v)) onChange([...values, v]);
    setDraft("");
  };

  return (
    <View style={{ gap: 10 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: c.card,
          borderColor: c.input,
          borderWidth: 1,
          borderRadius: c.radius,
          paddingHorizontal: 14,
          paddingVertical: 4,
        }}
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={commit}
          returnKeyType="done"
          blurOnSubmit={false}
          placeholder={placeholder}
          placeholderTextColor={c.mutedForeground}
          style={{
            flex: 1,
            paddingVertical: 10,
            fontFamily: "Inter_400Regular",
            color: c.foreground,
            fontSize: 15,
          }}
        />
        <Pressable
          onPress={commit}
          hitSlop={10}
          style={{
            backgroundColor: c.primary,
            borderRadius: 999,
            width: 30,
            height: 30,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="plus" color={c.primaryForeground} size={18} />
        </Pressable>
      </View>
      {values.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {values.map((v, i) => (
            <Chip
              key={`${v}-${i}`}
              label={v}
              onRemove={() => onChange(values.filter((_, idx) => idx !== i))}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
