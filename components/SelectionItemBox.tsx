import { View, Text, Pressable } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import type { item } from "../redux/itemsSlice";
import { Garment } from "./ItemBox";
import { thumbnailGridStyles as grid } from "./thumbnailGridStyles";
import { ui, usePalette } from "./Wardrobe";

export function SelectionItemBox({
  piece,
  selected,
  toggle,
}: {
  piece: item;
  selected: boolean;
  toggle: () => void;
}) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={toggle}
      style={{ marginBottom: 10 }}
    >
      <View
        style={[
          grid.tile,
          {
            borderRadius: 14,
            backgroundColor: p.photo,
            borderColor: p.accent,
            borderWidth: selected ? 3 : 0,
          },
        ]}
      >
        <Garment piece={piece} />
        <View
          style={{
            position: "absolute",
            right: 8,
            top: 8,
            borderRadius: 16,
            width: 27,
            height: 27,
            borderWidth: 1,
            borderColor: selected ? p.button : p.line,
            backgroundColor: selected ? p.button : p.bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {selected && <Icon name="check" size={18} color="white" />}
        </View>
      </View>
      <Text
        style={[ui.label, { color: p.ink, marginTop: 6, paddingHorizontal: 4 }]}
        numberOfLines={1}
      >
        {piece.name}
      </Text>
    </Pressable>
  );
}
