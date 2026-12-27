import {
  View,
  Text,
  ScrollView,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useState } from "react";
import { useSelector } from "react-redux";
import Icon from "react-native-vector-icons/Feather";
import { RootState } from "../../redux/store";
import {
  Action,
  Empty,
  Tool,
  ui,
  usePalette,
  useLang,
} from "../../components/Wardrobe";
import { Garment } from "../../components/ItemBox";
import { LogSheet } from "../../components/LogComponent";
import { copy, history, when, eventDay, locales } from "../../utils/wardrobe";
import { defaultCategories } from "./Category";
import { localization } from "../../utils/localization";

export function ItemDetail({ route, navigation: nav }: any) {
  const p = usePalette(),
    l = useLang(),
    { height, width } = useWindowDimensions();
  const [selected, setSelected] = useState("");
  const { items, logs, collectionTags } = useSelector(
    (s: RootState) => s.itemsList,
  );
  const custom = useSelector((s: RootState) => s.CategoryList.Categories);
  const piece = items.find(x => x.id === route.params?.id);
  if (!piece) {
    return (
      <View
        style={{ flex: 1, backgroundColor: p.bg, justifyContent: "center" }}
      >
        <Empty title={copy.missing[l]} icon="shopping-bag">
          <Action
            label={localization.My_closet[l]}
            onPress={() => nav.popTo("StackNavHome", { screen: "Closet" })}
          />
        </Empty>
      </View>
    );
  }
  const cat = [...defaultCategories, ...custom].find(
    c => c.index === piece.category,
  );
  const tags = collectionTags
    .filter(t => piece.collection?.includes(t.value))
    .map(t => t.label);
  const wears = history(logs, piece.logIds);
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={[ui.space, { paddingHorizontal: 9, minHeight: 56 }]}>
        <Tool
          icon="arrow-left"
          label={localization.Close[l]}
          onPress={() => nav.goBack()}
        />
        <Pressable
          accessibilityRole="button"
          style={{ padding: 13 }}
          onPress={() => nav.navigate("ItemForm", { editingIndex: piece.id })}
        >
          <Text style={[ui.label, { color: p.accent }]}>{copy.edit[l]}</Text>
        </Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{
            backgroundColor: p.photo,
            height: Math.min(width * 0.85, height * 0.42),
          }}
        >
          <Garment piece={piece} />
        </View>
        <View style={{ padding: 20 }}>
          <Text style={[ui.title, { color: p.ink, fontSize: 34 }]}>
            {piece.name}
          </Text>
          <Text style={{ color: p.dim, fontSize: 16, marginTop: 4 }}>
            {[cat?.name[l] || cat?.name[0] || piece.type, ...tags]
              .filter(Boolean)
              .join("   ·   ")}
          </Text>
          <View
            style={[
              ui.row,
              {
                paddingVertical: 15,
                borderTopWidth: 1,
                borderBottomWidth: 1,
                borderColor: p.line,
                marginVertical: 20,
              },
            ]}
          >
            {[
              [String(wears.length), copy.worn[l]],
              [when(wears[0], l), copy.last[l]],
            ].map(([value, label], i) => (
              <View
                key={label}
                style={{
                  flex: 1,
                  paddingLeft: i ? 18 : 0,
                  borderLeftWidth: i,
                  borderColor: p.line,
                }}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[ui.section, { color: p.ink }]}
                >
                  {value}
                </Text>
                <Text style={{ fontSize: 15, color: p.dim }}>{label}</Text>
              </View>
            ))}
          </View>
          {!!wears.length && (
            <Text style={[ui.section, { color: p.ink, marginBottom: 8 }]}>
              {copy.recent[l]}
            </Text>
          )}
          {wears.slice(0, 10).map(log => (
            <Pressable
              key={log.eventId}
              accessibilityRole="button"
              style={[
                ui.row,
                {
                  gap: 9,
                  minHeight: 54,
                  borderBottomWidth: 1,
                  borderColor: p.line,
                },
              ]}
              onPress={() => setSelected(log.eventId)}
            >
              <Text style={[ui.label, { flex: 1, color: p.ink }]}>
                {log.eventName}
              </Text>
              <Text style={{ color: p.dim }}>
                {eventDay(log).locale(locales[l]).format("D MMM YYYY")}
              </Text>
              <Icon name="chevron-right" size={18} color={p.ink} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={{ padding: 15 }}>
        <Action
          label={copy.log[l]}
          onPress={() => nav.navigate("ItemSelector", { id: piece.id })}
        />
      </View>
      <LogSheet
        log={logs.find(x => x.eventId === selected)}
        close={() => setSelected("")}
      />
    </View>
  );
}
