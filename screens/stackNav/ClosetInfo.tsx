import { View, Text, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { RootState } from "../../redux/store";
import { ItemBox } from "../../components/ItemBox";
import {
  Heading,
  Tool,
  usePalette,
  useLang,
  ui,
} from "../../components/Wardrobe";
import { copy, ranked } from "../../utils/wardrobe";
import { defaultCategories } from "./Category";
import { localization } from "../../utils/localization";
import { thumbnailGridStyles as grid } from "../../components/thumbnailGridStyles";
export function ClosetInfo() {
  const p = usePalette(),
    l = useLang(),
    nav = useNavigation<any>();
  const { items, logs, collectionTags } = useSelector(
    (s: RootState) => s.itemsList,
  );
  const custom = useSelector((s: RootState) => s.CategoryList.Categories);
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingHorizontal: 13 }}>
      <Heading title={copy.stats[l]}>
        <Tool
          icon="settings"
          label={localization.Settings[l]}
          onPress={() => nav.navigate("Settings")}
        />
      </Heading>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 26 }}
      >
        <View
          style={[
            ui.row,
            {
              backgroundColor: p.soft,
              borderRadius: 16,
              paddingVertical: 20,
              marginHorizontal: 4,
            },
          ]}
        >
          {[
            [items.length, copy.items[l]],
            [logs.length, copy.outfits[l]],
            [collectionTags.length, localization.Collections[l]],
          ].map(([count, label], i) => (
            <View
              key={i}
              style={{
                flex: 1,
                alignItems: "center",
                borderLeftWidth: i ? 1 : 0,
                borderColor: p.line,
              }}
            >
              <Text style={[ui.title, { fontSize: 30, color: p.accent }]}>
                {count}
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontSize: 14, color: p.ink }}
              >
                {label}
              </Text>
            </View>
          ))}
        </View>
        <Text
          style={[ui.section, { color: p.ink, marginTop: 24, marginLeft: 6 }]}
        >
          {copy.categories[l]}
        </Text>
        {[...defaultCategories, ...custom].map(cat => {
          const count = items.filter(x => x.category === cat.index).length;
          return (
            <View
              key={cat.index}
              style={[ui.row, { gap: 14, minHeight: 48, paddingHorizontal: 7 }]}
            >
              <Text
                numberOfLines={1}
                style={{ flex: 1, color: p.ink, fontSize: 16 }}
              >
                {cat.name[l] || cat.name[0]}
              </Text>
              <View
                style={{
                  flex: 1.4,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: p.photo,
                }}
              >
                <View
                  style={{
                    height: 7,
                    borderRadius: 4,
                    width: ((count / (items.length || 1)) * 100 +
                      "%") as `${number}%`,
                    backgroundColor: p.accent,
                  }}
                />
              </View>
              <Text
                style={[
                  ui.label,
                  { color: p.ink, minWidth: 30, textAlign: "right" },
                ]}
              >
                {count}
              </Text>
            </View>
          );
        })}
        {[true, false].map(month => {
          const rows = ranked(items, logs, month);
          return rows.length ? (
            <View key={String(month)}>
              <Text
                style={[
                  ui.section,
                  {
                    color: p.ink,
                    marginLeft: 7,
                    marginTop: 22,
                    marginBottom: 12,
                  },
                ]}
              >
                {month ? copy.month[l] : copy.top[l]}
              </Text>
              <View style={grid.grid}>
                {rows.map(({ piece, count }) => (
                  <View key={piece.id} style={grid.cell}>
                    <ItemBox
                      piece={piece}
                      subtitle={copy.worn[l] + " · " + count}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : null;
        })}
      </ScrollView>
    </View>
  );
}
