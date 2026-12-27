import { View, ScrollView, Keyboard, useColorScheme } from "react-native";
import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { useNavigation } from "@react-navigation/native";
import { item } from "../../redux/itemsSlice";
import { ItemBox } from "../../components/ItemBox";
import {
  Action,
  Sheet,
  Empty,
  useLang,
  usePalette,
} from "../../components/Wardrobe";
import { copy } from "../../utils/wardrobe";
import HomeFilterPanel, {
  HomeFilterActions,
  HomeFilterState,
} from "./HomeFilterPanel";
import HomeHeader from "./HomeHeader";
import { HomeFilter, filterItemsBySearch } from "../../utils/filters";
import {
  getCollectionSortValue,
  getOrderedCollectionTags,
} from "../../utils/collectionOrder";
import { defaultCategories } from "../stackNav/Category";

import { ThemeNameType } from "react-native-dropdown-picker";
import { CollectionContainer } from "../../components/CollectionContainer";
import { localization } from "../../utils/localization";
import { thumbnailGridStyles } from "../../components/thumbnailGridStyles";

export function HomeBottom() {
  //this is the main page
  const navigation = useNavigation<any>();
  const itemsState = useSelector((state: RootState) => state.itemsList);
  const [search, setSearch] = useState("");

  const [large, setLarge] = useState(false);

  const [sortValue, setSortValue] = useState("LA");
  const [categoriesFilter, setCategoriesFilter] = useState<any[]>([]);
  const [TypeFilter, setTypeFilter] = useState<string[]>([]);
  const [seasonFilter, setSeasonFilter] = useState("");
  const [colorFilter, setColorFilter] = useState<string[]>([]);

  const [OpenCategoriesFilter, setOpenCategoriesFilter] = useState(false);
  const [OpenTypeFilter, setOpenTypeFilter] = useState(false);
  const [OpenSeasonFilter, setOpenSeasonFilter] = useState(false);
  const [OpenColorFilter, setOpenColorFilter] = useState(false);

  const filterState: HomeFilterState = {
    sortValue,
    seasonFilter,
    categoriesFilter,
    TypeFilter,
    colorFilter,
    OpenSeasonFilter,
    OpenCategoriesFilter,
    OpenTypeFilter,
    OpenColorFilter,
  };

  const filterActions: HomeFilterActions = {
    setSortValue,
    setSeasonFilter,
    setCategoriesFilter,
    setTypeFilter,
    setColorFilter,
    setOpenSeasonFilter,
    setOpenCategoriesFilter,
    setOpenTypeFilter,
  };

  const storedSettings = useSelector((state: RootState) => state.settings);

  const storedCategories = useSelector(
    (state: RootState) => state.CategoryList.Categories,
  );

  const storedCatTypes = useSelector(
    (state: RootState) => state.CategoryList.CategoryCustomTypes,
  );

  const CategoriesList = defaultCategories
    .concat(storedCategories)
    ?.map(cat => ({
      label: cat.name[storedSettings.language ?? 0] || cat.name[0],
      value: cat.index,
    }));

  const p = usePalette(),
    l = useLang();
  const colorScheme = (
    useColorScheme() === "dark" ? "DARK" : "LIGHT"
  ) as ThemeNameType;
  const [open, setOpen] = useState(false);
  const filtered = !!(
    seasonFilter ||
    categoriesFilter.length ||
    TypeFilter.length ||
    colorFilter.length ||
    sortValue !== "LA"
  );
  useEffect(() => {
    setTypeFilter([]);
  }, [categoriesFilter]);
  const reset = () => {
    setSearch("");
    setCategoriesFilter([]);
    setTypeFilter([]);
    setSeasonFilter("");
    setColorFilter([]);
    setSortValue("LA");
  };
  const { groups, loose, total } = useMemo(() => {
    const matches = filterItemsBySearch(
      HomeFilter(
        {
          categories: categoriesFilter,
          sortValue,
          types: TypeFilter,
          season: seasonFilter,
          colors: colorFilter,
        },
        itemsState.items,
        false,
      ) as item[],
      search.trim(),
    );
    const tags = getOrderedCollectionTags(
      itemsState.collectionTags,
      getCollectionSortValue(storedSettings.collectionSortValue),
    );
    const groups = tags
      .map(tag => ({
        tag,
        items: matches.filter(x => x.collection?.includes(tag.value)),
      }))
      .filter(group => group.items.length);
    const loose = matches.filter(
      x => !tags.some(t => x.collection?.includes(t.value)),
    );
    return { groups, loose, total: matches.length };
  }, [
    categoriesFilter,
    sortValue,
    TypeFilter,
    seasonFilter,
    colorFilter,
    itemsState.items,
    search,
    itemsState.collectionTags,
    storedSettings.collectionSortValue,
  ]);
  const grid = (items: item[]) => (
    <View style={thumbnailGridStyles.grid}>
      {items.map(piece => (
        <View
          key={piece.id}
          style={[
            thumbnailGridStyles.cell,
            large && { width: "100%", maxWidth: 480 },
          ]}
        >
          <ItemBox piece={piece} />
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingHorizontal: 8 }}>
      <HomeHeader
        search={search}
        setSearch={setSearch}
        large={large}
        toggle={() => setLarge(!large)}
        filtered={filtered}
        open={() => {
          Keyboard.dismiss();
          setOpenColorFilter(false);
          setOpen(true);
        }}
        categories={CategoriesList}
        selected={categoriesFilter}
        choose={setCategoriesFilter}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 22 }}
      >
        {groups.map(({ tag, items }) => (
          <CollectionContainer
            key={tag.value}
            label={tag.label}
            color={tag.color}
            forceOpen={!!search || filtered}
          >
            {grid(items)}
          </CollectionContainer>
        ))}
        {grid(loose)}
        {!total &&
          (itemsState.items.length ? (
            <Empty title={copy.none[l]} icon="search">
              <Action label={localization.Reset[l]} onPress={reset} />
            </Empty>
          ) : (
            <Empty title={copy.empty[l]} icon="shopping-bag">
              <Action
                label={copy.addItem[l]}
                onPress={() => navigation.navigate("Category")}
              />
            </Empty>
          ))}
      </ScrollView>
      <Sheet open={open} close={() => setOpen(false)} title={copy.filter[l]}>
        <Action
          secondary
          label={
            OpenColorFilter
              ? copy.filter[l]
              : localization.FilterByColor[l] + " (" + colorFilter.length + ")"
          }
          onPress={() => setOpenColorFilter(!OpenColorFilter)}
        />
        <HomeFilterPanel
          filterState={filterState}
          filterActions={filterActions}
          CategoriesList={CategoriesList}
          colorScheme={colorScheme}
          storedSettings={storedSettings}
          storedCatTypes={storedCatTypes}
        />
        <View style={{ marginTop: 16, gap: 10 }}>
          {OpenColorFilter && (
            <Action
              secondary
              label={localization.Reset[l]}
              onPress={() => setColorFilter([])}
            />
          )}
          <Action
            label={localization.Close[l]}
            onPress={() => setOpen(false)}
          />
        </View>
      </Sheet>
    </View>
  );
}
