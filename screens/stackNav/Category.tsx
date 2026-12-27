import { ScrollView, View, Text, Pressable, Alert } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { RootState } from "../../redux/store";
import { delCategory } from "../../redux/categoriesSlice";
import { ThemeView } from "../../components/ThemeView";
import { BackButton } from "../../components/BackButton";
import {
  Tool,
  ui,
  Action,
  usePalette,
  useLang,
} from "../../components/Wardrobe";
import { copy } from "../../utils/wardrobe";
import { localization } from "../../utils/localization";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  accessoriesSprite,
  shoesSprite,
  trousersSprite,
  tshirtSprite,
} from "./images";
export const defaultCategories = [
  {
    name: localization.Tops,
    spriteSheet: tshirtSprite,
    screen: "ItemForm",
    index: 0,
  },
  {
    name: localization.Bottoms,
    spriteSheet: trousersSprite,
    screen: "ItemForm",
    index: 1,
  },
  {
    name: localization.Shoes,
    spriteSheet: shoesSprite,
    screen: "ItemForm",
    index: 2,
  },
  {
    name: localization.Accessories,
    spriteSheet: accessoriesSprite,
    screen: "ItemForm",
    index: 3,
  },
];
export function Category() {
  const nav = useNavigation<any>(),
    dispatch = useDispatch(),
    l = useLang(),
    p = usePalette();
  const custom = useSelector((s: RootState) => s.CategoryList.Categories);
  return (
    <ThemeView>
      <BackButton pageTitle={copy.addItem[l]} />
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        {[...defaultCategories, ...custom].map(cat => {
          const label = cat.name[l] || cat.name[0];
          return (
            <View
              key={cat.index}
              style={[
                ui.row,
                { borderBottomWidth: 1, borderColor: p.line, minHeight: 82 },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                style={[ui.row, { flex: 1, minHeight: 82, gap: 15 }]}
                onPress={() =>
                  nav.navigate("ModeScreen", {
                    selectedCategory: cat.index,
                    screenName: cat.screen,
                  })
                }
              >
                <View
                  style={[
                    ui.icon,
                    { backgroundColor: p.soft, borderRadius: 14 },
                  ]}
                >
                  <Icon
                    name={
                      [
                        "tshirt-crew-outline",
                        "hanger",
                        "shoe-sneaker",
                        "watch-variant",
                      ][cat.index] || "tag-outline"
                    }
                    size={27}
                    color={p.accent}
                  />
                </View>
                <Text
                  style={[ui.label, { color: p.ink, flex: 1, fontSize: 18 }]}
                >
                  {label}
                </Text>
              </Pressable>
              {cat.index >= defaultCategories.length && (
                <Tool
                  icon="trash-2"
                  label={localization.Delete[l]}
                  onPress={() =>
                    Alert.alert(localization.Delete[l], label, [
                      { text: localization.No[l], style: "cancel" },
                      {
                        text: localization.Delete[l],
                        style: "destructive",
                        onPress: () =>
                          dispatch(delCategory({ index: cat.index })),
                      },
                    ])
                  }
                />
              )}
              <Tool
                icon="edit-2"
                label={localization.Edit_Category[l]}
                onPress={() =>
                  nav.navigate("EditCategory", { categoryIndex: cat.index })
                }
              />
            </View>
          );
        })}
        <View style={{ marginTop: 24 }}>
          <Action
            secondary
            label={localization.Add_New_Category[l]}
            onPress={() =>
              nav.navigate("CategoryForm", { selectedCategory: -1 })
            }
          />
        </View>
      </ScrollView>
    </ThemeView>
  );
}
