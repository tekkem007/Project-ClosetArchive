import { ReactNode } from "react";
import { View, Pressable, Text } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { toggleCollection } from "../redux/itemsSlice";
import { ui, usePalette } from "./Wardrobe";

export function CollectionContainer({
  label,
  color,
  children,
  forceOpen = false,
}: {
  label: string;
  color?: string;
  children: ReactNode;
  forceOpen?: boolean;
}) {
  const p = usePalette(),
    dispatch = useDispatch();
  const visible = useSelector(
    (s: RootState) =>
      s.itemsList.collectionTags.find(x => x.label === label)?.isOpen ?? true,
  );
  const expanded = visible || forceOpen;
  return (
    <View>
      <Pressable
        disabled={forceOpen}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => dispatch(toggleCollection({ name: label }))}
        style={[ui.row, { gap: 10, paddingHorizontal: 9, minHeight: 50 }]}
      >
        <View
          style={{
            borderColor: p.line,
            borderWidth: 1,
            width: 14,
            height: 14,
            borderRadius: 8,
            backgroundColor: color || p.accent,
          }}
        />
        <Text style={[ui.section, { color: p.ink, flex: 1 }]}>{label}</Text>
        {!forceOpen && (
          <Icon
            name={expanded ? "chevron-up" : "chevron-down"}
            color={p.dim}
            size={20}
          />
        )}
      </Pressable>
      {expanded && children}
    </View>
  );
}
