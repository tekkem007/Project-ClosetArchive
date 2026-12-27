import { ReactNode } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  useColorScheme,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { localization } from "../utils/localization";

export const paper = {
  bg: "#FCF9F4",
  ink: "#191B19",
  dim: "#645F59",
  photo: "#EBE5DC",
  line: "#D5CEC4",
  accent: "#09564C",
  button: "#09564C",
  soft: "#E0EEE8",
};
export const night = {
  bg: "#151B19",
  ink: "#FAF6EE",
  dim: "#C3C9C4",
  photo: "#303633",
  line: "#4A534E",
  accent: "#8DD9C5",
  button: "#14665A",
  soft: "#254039",
};
export const usePalette = () => (useColorScheme() === "dark" ? night : paper);
export const useLang = () =>
  useSelector((s: RootState) => s.settings.language) || 0;
export const ui = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  space: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: "serif",
    fontSize: 37,
    fontWeight: "bold",
    letterSpacing: -1.15,
  },
  section: {
    fontFamily: "serif",
    fontWeight: "bold",
    fontSize: 23,
    letterSpacing: -0.45,
  },
  label: { fontSize: 16, fontWeight: "600" },
  icon: {
    height: 46,
    width: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  field: {
    borderWidth: 1,
    borderRadius: 26,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
  },
  button: {
    minHeight: 49,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
});
export function Heading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  const p = usePalette(),
    l = useLang();
  return (
    <View
      style={[
        ui.row,
        {
          minHeight: 76,
          flexDirection: l === 1 ? "row-reverse" : "row",
          paddingLeft: 5,
        },
      ]}
    >
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          ui.title,
          { color: p.ink, flex: 1, textAlign: l === 1 ? "right" : "left" },
        ]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
export function Tool({
  icon,
  label,
  onPress,
  active = false,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        ui.icon,
        {
          borderRadius: 24,
          backgroundColor: active || pressed ? p.soft : "transparent",
        },
      ]}
    >
      <Icon name={icon} size={22} color={active ? p.accent : p.ink} />
    </Pressable>
  );
}
export function Search({
  value,
  set,
  placeholder,
  autoFocus = false,
}: {
  value: string;
  set: (v: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const p = usePalette(),
    l = useLang();
  return (
    <View style={[ui.field, { borderColor: p.line }]}>
      <Icon name="search" size={20} color={p.ink} />
      <TextInput
        value={value}
        autoFocus={autoFocus}
        onChangeText={set}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={p.dim}
        returnKeyType="search"
        style={{
          fontSize: 16,
          color: p.ink,
          flex: 1,
          paddingHorizontal: 12,
          minHeight: 44,
          textAlign: l === 1 ? "right" : "left",
        }}
      />
      {!!value && (
        <Tool icon="x" label={localization.Reset[l]} onPress={() => set("")} />
      )}
    </View>
  );
}
export function Action({
  label,
  onPress,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        {
          backgroundColor: secondary ? p.soft : p.button,
          opacity: pressed ? 0.68 : 1,
        },
      ]}
    >
      <Text
        style={[
          ui.label,
          { color: secondary ? p.accent : "#fff", textAlign: "center" },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Empty({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children?: ReactNode;
}) {
  const p = usePalette();
  return (
    <View
      style={{
        alignItems: "center",
        gap: 18,
        paddingVertical: 50,
        paddingHorizontal: 16,
      }}
    >
      <Icon name={icon} size={36} color={p.accent} />
      <Text style={[ui.section, { color: p.ink, textAlign: "center" }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}
export function Sheet({
  open,
  close,
  title,
  children,
}: {
  open: boolean;
  close: () => void;
  title: string;
  children: ReactNode;
}) {
  const p = usePalette(),
    l = useLang();
  return (
    <Modal
      visible={open}
      transparent
      onRequestClose={close}
      animationType="fade"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "#091B1866",
        }}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel={localization.Close[l]}
        />
        <View
          style={{
            padding: 18,
            paddingBottom: 30,
            maxHeight: "90%",
            borderTopLeftRadius: 25,
            borderTopRightRadius: 25,
            backgroundColor: p.bg,
          }}
        >
          <View style={[ui.row, { marginBottom: 10 }]}>
            <Text style={[ui.section, { flex: 1, color: p.ink }]}>{title}</Text>
            <Tool label={localization.Close[l]} onPress={close} icon="x" />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
