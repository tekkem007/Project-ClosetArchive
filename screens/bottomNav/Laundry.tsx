import { View, Text, FlatList } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../redux/store";
import { resetLaundryCounter, laundryRefresher } from "../../redux/itemsSlice";
import { copy, due } from "../../utils/wardrobe";
import { localization } from "../../utils/localization";
import { ItemBox } from "../../components/ItemBox";
import {
  Action,
  Empty,
  Heading,
  Tool,
  useLang,
  usePalette,
} from "../../components/Wardrobe";
export function Laundry() {
  const p = usePalette(),
    l = useLang(),
    nav = useNavigation<any>(),
    dispatch = useDispatch();
  const settings = useSelector((s: RootState) => s.settings);
  const items = useSelector((s: RootState) => s.itemsList.items).filter(piece =>
    due(piece, settings),
  );
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingHorizontal: 14 }}>
      <Heading title={copy.laundry[l]}>
        <Tool
          icon="settings"
          label={localization.Settings[l]}
          onPress={() => nav.navigate("Settings")}
        />
      </Heading>
      {!!items.length && (
        <Text
          style={{
            color: p.dim,
            fontSize: 16,
            marginBottom: 16,
            paddingLeft: 5,
          }}
        >
          {copy.items[l]} · {items.length}
        </Text>
      )}
      <FlatList
        data={items}
        keyExtractor={piece => piece.id}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={{ width: "50%", padding: 5, marginBottom: 17 }}>
            <ItemBox
              piece={item}
              subtitle={copy.worn[l] + " · " + item.laundryCounter}
            />
            <Action
              label={copy.washed[l]}
              onPress={() => {
                dispatch(resetLaundryCounter({ selectedId: item.id }));
                dispatch(laundryRefresher());
              }}
            />
          </View>
        )}
        ListEmptyComponent={
          <Empty
            title={settings.enableLaundry ? copy.clean[l] : copy.off[l]}
            icon="check-circle"
          >
            {!settings.enableLaundry && (
              <Action
                label={localization.Settings[l]}
                onPress={() => nav.navigate("Settings")}
              />
            )}
          </Empty>
        }
      />
    </View>
  );
}
