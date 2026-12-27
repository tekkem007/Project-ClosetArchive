import { useSelector } from "react-redux";
import { ThemeView } from "../../components/ThemeView";
import { ScrollView, View } from "react-native";
import React, { useState, useMemo } from "react";
import { CollectionContainer } from "../../components/CollectionContainer";
import {
  filterCollectionsBySearch,
  filterItemsBySearch,
} from "../../utils/filters";
import {
  getCollectionSortValue,
  getOrderedCollectionTags,
} from "../../utils/collectionOrder";
import { Action, Search, useLang, Empty } from "../../components/Wardrobe";
import { copy } from "../../utils/wardrobe";
import { RootState } from "../../redux/store";
import { item } from "../../redux/itemsSlice";
import { SelectionItemBox } from "../../components/SelectionItemBox";
import { useNavigation } from "@react-navigation/native";
import { BackButton } from "../../components/BackButton";

import { localization } from "../../utils/localization";
import { thumbnailGridStyles } from "../../components/thumbnailGridStyles";

export const ItemSelector = ({ route }: any) => {
  const itemsState = useSelector((state: RootState) => state.itemsList);
  const storedSettings = useSelector((state: RootState) => state.settings);
  const [search, setSearch] = useState("");
  const l = useLang();
  const [selectedIdCollector, setSelectedIdCollector] = useState<string[]>(
    route.params?.id ? [route.params.id] : [],
  );
  const navigation = useNavigation<any>();
  const groupedData = useMemo(() => {
    let collections: item[][] = [];
    let tags = getOrderedCollectionTags(
      itemsState.collectionTags,
      getCollectionSortValue(storedSettings.collectionSortValue),
    );
    let items = itemsState.items;

    if (tags.length > 0) {
      for (let i = 0; i < tags.length; i++) {
        const col = items.filter(x => x.collection?.includes(tags[i].value));
        collections.push(col);
      }
    }

    const nonCollected = items.filter(
      x => !x.collection || x.collection.length === 0,
    );

    return {
      tags,
      collections: filterCollectionsBySearch(collections, search),
      nonCollected: filterItemsBySearch(nonCollected, search),
    };
  }, [
    itemsState.items,
    itemsState.collectionTags,
    search,
    storedSettings.collectionSortValue,
  ]);

  const grid = (pieces: item[]) => (
    <View style={thumbnailGridStyles.grid}>
      {pieces.map(piece => (
        <View key={piece.id} style={thumbnailGridStyles.cell}>
          <SelectionItemBox
            piece={piece}
            selected={selectedIdCollector.includes(piece.id)}
            toggle={() =>
              setSelectedIdCollector(ids =>
                ids.includes(piece.id)
                  ? ids.filter(id => id !== piece.id)
                  : [...ids, piece.id],
              )
            }
          />
        </View>
      ))}
    </View>
  );
  return (
    <ThemeView>
      <BackButton pageTitle={localization.SelectItems[l]} />
      <View style={{ marginHorizontal: 16, marginBottom: 10 }}>
        <Search placeholder={copy.search[l]} value={search} set={setSearch} />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 8 }}
      >
        {groupedData.tags.map((tag, i) =>
          groupedData.collections[i].length ? (
            <CollectionContainer
              key={tag.value}
              label={tag.label}
              color={tag.color}
              forceOpen={
                !!search ||
                groupedData.collections[i].some(x => x.id === route.params?.id)
              }
            >
              {grid(groupedData.collections[i])}
            </CollectionContainer>
          ) : null,
        )}
        {grid(groupedData.nonCollected)}
        {!itemsState.items.length ? (
          <Empty title={copy.empty[l]} icon="shopping-bag">
            <Action
              label={copy.addItem[l]}
              onPress={() => navigation.navigate("Category")}
            />
          </Empty>
        ) : (
          !groupedData.nonCollected.length &&
          !groupedData.collections.some(x => x.length) && (
            <Empty title={copy.none[l]} icon="search" />
          )
        )}
      </ScrollView>
      {!!itemsState.items.length && (
        <View style={{ padding: 16 }}>
          <Action
            secondary={!selectedIdCollector.length}
            label={
              selectedIdCollector.length
                ? localization.Next[l] + "  ·  " + selectedIdCollector.length
                : localization.SelectAtLeastOneItem[l]
            }
            onPress={() => {
              if (selectedIdCollector.length)
                navigation.navigate("EventLogForm", {
                  selectedIDs: selectedIdCollector,
                  date: route.params?.date,
                });
            }}
          />
        </View>
      )}
    </ThemeView>
  );
};
