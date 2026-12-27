import { View, Text, Pressable, Alert } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { RootState } from "../redux/store";
import { deleteEventLog, deleteLog, logsType } from "../redux/itemsSlice";
import { copy, eventDay, when, locales } from "../utils/wardrobe";
import { localization } from "../utils/localization";
import { Garment } from "./ItemBox";
import { Sheet, Tool, usePalette, ui, useLang } from "./Wardrobe";

export function OutfitPhotos({
  log,
  close,
}: {
  log: logsType;
  close?: () => void;
}) {
  const p = usePalette(),
    nav = useNavigation<any>();
  const items = useSelector((s: RootState) => s.itemsList.items);
  const pieces = items.filter(x => x.logIds?.includes(log.eventId));
  if (!pieces.length) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        backgroundColor: p.photo,
        borderRadius: 16,
        padding: 5,
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {pieces.map(piece => (
        <Pressable
          key={piece.id}
          accessibilityRole="button"
          accessibilityLabel={piece.name}
          style={({ pressed }) => ({
            width: pieces.length === 1 ? "100%" : "50%",
            aspectRatio: pieces.length === 1 ? 1.65 : 0.89,
            padding: 5,
            opacity: pressed ? 0.66 : 1,
          })}
          onPress={() => {
            close?.();
            nav.push("ItemDetail", { id: piece.id });
          }}
        >
          <Garment piece={piece} />
        </Pressable>
      ))}
    </View>
  );
}
export function LogComponent({
  log,
  onOpen,
}: {
  log: logsType;
  onOpen: () => void;
}) {
  const p = usePalette(),
    l = useLang();
  return (
    <View style={{ marginTop: 19, marginBottom: 4 }}>
      <View style={[ui.row, { marginBottom: 10, paddingLeft: 4 }]}>
        <Pressable
          style={{ flex: 1 }}
          onPress={onOpen}
          accessibilityRole="button"
        >
          <Text style={{ fontSize: 14, color: p.dim }}>{when(log, l)}</Text>
          <Text style={[ui.section, { fontSize: 26, color: p.ink }]}>
            {log.eventName}
          </Text>
        </Pressable>
        <Tool icon="more-horizontal" label={copy.details[l]} onPress={onOpen} />
      </View>
      <OutfitPhotos log={log} />
    </View>
  );
}
export function LogSheet({
  log,
  close,
}: {
  log?: logsType;
  close: () => void;
}) {
  const p = usePalette(),
    l = useLang(),
    dispatch = useDispatch();
  if (!log) return null;
  function remove(id: string) {
    Alert.alert(localization.Delete[l], localization.ConfirmDelete[l], [
      { text: localization.No[l], style: "cancel" },
      {
        text: localization.Delete[l],
        style: "destructive",
        onPress: () => {
          close();
          dispatch(deleteLog({ selectedLogId: id }));
          dispatch(deleteEventLog({ selectedLogId: id }));
        },
      },
    ]);
  }
  return (
    <Sheet open close={close} title={log.eventName}>
      <Text style={{ color: p.dim, fontSize: 16, marginBottom: 16 }}>
        {eventDay(log).locale(locales[l]).format("dddd, D MMM YYYY  ·  HH:mm")}
      </Text>
      <OutfitPhotos log={log} close={close} />
      {!!log.additionalNotes && (
        <Text
          style={{
            color: p.ink,
            fontSize: 16,
            lineHeight: 22,
            marginVertical: 14,
          }}
        >
          {log.additionalNotes}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={() => remove(log.eventId)}
        style={{ paddingVertical: 18 }}
      >
        <Text
          style={[
            ui.label,
            {
              textAlign: "center",
              color: p.bg === "#151B19" ? "#FFA594" : "#A43222",
            },
          ]}
        >
          {localization.Delete[l]}
        </Text>
      </Pressable>
    </Sheet>
  );
}
