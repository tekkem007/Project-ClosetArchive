import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import type { item } from "../redux/itemsSlice";
import { photoUri } from "../utils/cutout";
import { layoutFinder } from "../utils/data";
import useHeatmap from "../hooks/useHeatmap";
import { history, when } from "../utils/wardrobe";
import { ui, useLang, usePalette } from "./Wardrobe";
import { thumbnailGridStyles as grid } from "./thumbnailGridStyles";

export function Garment({ piece }: { piece: item }) {
  const types = useSelector(
    (s: RootState) => s.CategoryList.CategoryCustomTypes,
  );
  if (piece.image)
    return (
      <Image
        accessibilityLabel={piece.name}
        source={{ uri: photoUri(piece.image) }}
        style={grid.photo}
      />
    );
  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      {[piece.primaryColor, piece.secondaryColor, piece.tertiaryColor].map(
        (color, i) => (
          <View key={i} style={{ flex: 1, backgroundColor: color || "#fff" }} />
        ),
      )}
      <Image
        source={layoutFinder(
          piece.type,
          types?.flatMap(t => t?.customTypes ?? []) ?? [],
        )}
        style={[
          StyleSheet.absoluteFill,
          { width: "100%", height: "100%", resizeMode: "contain" },
        ]}
      />
    </View>
  );
}
export function ItemBox({
  piece,
  subtitle,
}: {
  piece: item;
  subtitle?: string;
}) {
  const nav = useNavigation<any>(),
    p = usePalette(),
    l = useLang();
  const logs = useSelector((s: RootState) => s.itemsList.logs);
  const heat = useSelector((s: RootState) => s.settings.enableHeatMap);
  const border = useHeatmap(piece.logIds || []);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => nav.navigate("ItemDetail", { id: piece.id })}
      onLongPress={() => nav.navigate("ItemForm", { editingIndex: piece.id })}
      style={({ pressed }) => ({
        opacity: pressed ? 0.7 : 1,
        paddingBottom: 12,
      })}
    >
      <View
        style={[
          grid.tile,
          { aspectRatio: 0.87, borderRadius: 15, backgroundColor: p.photo },
        ]}
      >
        <Garment piece={piece} />
        {heat && (
          <View
            style={[
              StyleSheet.absoluteFill,
              { borderWidth: 4, borderRadius: 15, borderColor: border },
            ]}
          />
        )}
      </View>
      <Text
        numberOfLines={1}
        style={[ui.label, { color: p.ink, marginTop: 7, marginHorizontal: 4 }]}
      >
        {piece.name}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          fontSize: 14,
          color: p.dim,
          marginHorizontal: 4,
          marginTop: 2,
        }}
      >
        {subtitle ?? when(history(logs, piece.logIds)[0], l)}
      </Text>
    </Pressable>
  );
}
