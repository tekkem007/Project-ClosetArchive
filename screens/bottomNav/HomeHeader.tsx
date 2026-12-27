import { ScrollView, View, Pressable, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
  Heading,
  Tool,
  Search,
  useLang,
  usePalette,
} from "../../components/Wardrobe";
import { localization } from "../../utils/localization";
import { copy } from "../../utils/wardrobe";

export default function HomeHeader({
  search,
  setSearch,
  large,
  toggle,
  open,
  filtered,
  categories,
  selected,
  choose,
}: {
  search: string;
  setSearch: (v: string) => void;
  large: boolean;
  toggle: () => void;
  open: () => void;
  filtered: boolean;
  categories: { label: string; value: number }[];
  selected: number[];
  choose: (i: number[]) => void;
}) {
  const nav = useNavigation<any>(),
    l = useLang(),
    p = usePalette();
  return (
    <View style={{ paddingHorizontal: 8 }}>
      <Heading title={localization.My_closet[l]}>
        <Tool
          icon={large ? "grid" : "square"}
          label={copy.layout[l]}
          onPress={toggle}
        />
        <Tool
          icon="sliders"
          label={copy.filter[l]}
          onPress={open}
          active={filtered}
        />
        <Tool
          icon="settings"
          label={localization.Settings[l]}
          onPress={() => nav.navigate("Settings")}
        />
      </Heading>
      <Search value={search} set={setSearch} placeholder={copy.search[l]} />
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 9,
          paddingVertical: 12,
          flexDirection: l === 1 ? "row-reverse" : "row",
        }}
      >
        {[{ value: -1, label: copy.all[l] }, ...categories].map(
          ({ label, value }) => {
            const active =
              value === -1 ? !selected.length : selected.includes(value);
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => choose(value === -1 || active ? [] : [value])}
                style={{
                  borderRadius: 24,
                  borderWidth: 1,
                  borderColor: active ? p.button : p.line,
                  backgroundColor: active ? p.button : "transparent",
                  minWidth: 70,
                  paddingHorizontal: 17,
                  minHeight: 39,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: active ? "white" : p.ink,
                    fontWeight: active ? "600" : "400",
                    fontSize: 15,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          },
        )}
      </ScrollView>
    </View>
  );
}
