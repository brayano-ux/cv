import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}) {
  const c = useColors();
  const palette = {
    primary: { bg: c.primary, fg: c.primaryForeground, border: c.primary },
    secondary: { bg: c.secondary, fg: c.secondaryForeground, border: c.border },
    ghost: { bg: "transparent", fg: c.foreground, border: "transparent" },
    destructive: {
      bg: c.destructive,
      fg: c.destructiveForeground,
      border: c.destructive,
    },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: 1,
          borderRadius: c.radius,
          paddingVertical: 13,
          paddingHorizontal: 18,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} size="small" />
      ) : (
        <>
          {icon}
          <Text
            style={{
              color: palette.fg,
              fontFamily: "Inter_600SemiBold",
              fontSize: 15,
              letterSpacing: 0.2,
            }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const c = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: c.card,
          borderRadius: c.radius,
          padding: 18,
          borderWidth: 1,
          borderColor: c.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Input({
  label,
  error,
  style,
  ...props
}: TextInputProps & { label?: string; error?: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text
          style={{
            color: c.mutedForeground,
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={c.mutedForeground}
        style={[
          {
            backgroundColor: c.card,
            borderColor: error ? c.destructive : c.input,
            borderWidth: 1,
            borderRadius: c.radius,
            paddingHorizontal: 14,
            paddingVertical: Platform.OS === "ios" ? 12 : 10,
            color: c.foreground,
            fontFamily: "Inter_400Regular",
            fontSize: 15,
          },
          style,
        ]}
        {...props}
      />
      {error ? (
        <Text style={{ color: c.destructive, fontSize: 12 }}>{error}</Text>
      ) : null}
    </View>
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 24,
        marginBottom: 10,
      }}
    >
      <Text
        style={{
          color: c.foreground,
          fontFamily: "Inter_700Bold",
          fontSize: 20,
          letterSpacing: -0.3,
        }}
      >
        {title}
      </Text>
      {action}
    </View>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return (
    <Text
      style={{
        color: c.accent,
        fontFamily: "Inter_600SemiBold",
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: 2.5,
      }}
    >
      {children}
    </Text>
  );
}

export function Chip({
  label,
  onRemove,
  selected,
  onPress,
}: {
  label: string;
  onRemove?: () => void;
  selected?: boolean;
  onPress?: () => void;
}) {
  const c = useColors();
  const Wrapper: any = onPress ? Pressable : View;
  return (
    <Wrapper
      onPress={onPress}
      style={{
        backgroundColor: selected ? c.primary : c.secondary,
        borderColor: selected ? c.primary : c.border,
        borderWidth: 1,
        borderRadius: 999,
        paddingVertical: 6,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
      }}
    >
      <Text
        style={{
          color: selected ? c.primaryForeground : c.secondaryForeground,
          fontFamily: "Inter_500Medium",
          fontSize: 13,
        }}
      >
        {label}
      </Text>
      {onRemove ? (
        <Pressable onPress={onRemove} hitSlop={8}>
          <Text
            style={{
              color: selected ? c.primaryForeground : c.mutedForeground,
              fontSize: 14,
              marginTop: -1,
            }}
          >
            ×
          </Text>
        </Pressable>
      ) : null}
    </Wrapper>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const c = useColors();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: 36,
        paddingHorizontal: 24,
        gap: 8,
      }}
    >
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          fontSize: 17,
          color: c.foreground,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={{
            color: c.mutedForeground,
            textAlign: "center",
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            lineHeight: 20,
          }}
        >
          {description}
        </Text>
      ) : null}
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { padding: 20, gap: 14 },
});
