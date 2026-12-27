import { View, Text, Pressable, FlatList } from "react-native";
import { useState, useMemo } from "react";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { LogComponent, LogSheet } from "../../components/LogComponent";
import {
  Action,
  Empty,
  Heading,
  Tool,
  Search,
  Sheet,
  ui,
  useLang,
  usePalette,
} from "../../components/Wardrobe";
import { localization } from "../../utils/localization";
import { LogFilter } from "../../utils/filters";
import { calendarDays, copy, eventDay, locales } from "../../utils/wardrobe";
import dayjs from "dayjs";
import Icon from "react-native-vector-icons/Feather";

export function OutfitLog() {
  const nav = useNavigation<any>(),
    l = useLang(),
    p = usePalette();
  const logs = useSelector((s: RootState) => s.itemsList.logs);
  const [search, setSearch] = useState(""),
    [visible, setVisible] = useState(false),
    [sort, setSort] = useState("DD"),
    [showSort, setShowSort] = useState(false);
  const [calendar, setCalendar] = useState(false),
    [date, setDate] = useState(dayjs()),
    [selected, setSelected] = useState("");
  const list = useMemo(
    () => LogFilter(sort, logs, search.trim()),
    [sort, logs, search],
  );
  const days = new Set(list.map(log => eventDay(log).format("YYYY-MM-DD")));
  const shown = calendar
    ? list.filter(log => eventDay(log).isSame(date, "day"))
    : list;
  const options = [
    ["DD", localization.Date_Desc],
    ["DA", localization.Date_Asc],
    ["LA", localization.Last_Added],
    ["NA", localization.Name_Asc],
    ["ND", localization.Name_Desc],
  ] as const;
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingHorizontal: 16 }}>
      <Heading title={copy.outfits[l]}>
        <Tool
          icon="search"
          label={localization.SearchPlaceholder[l]}
          active={visible}
          onPress={() => {
            setSearch("");
            setVisible(!visible);
          }}
        />
        <Tool
          icon="sliders"
          label={copy.filter[l]}
          onPress={() => setShowSort(true)}
        />
      </Heading>
      {visible && (
        <View style={{ marginBottom: 12 }}>
          <Search
            value={search}
            set={setSearch}
            autoFocus
            placeholder={localization.SearchPlaceholder[l]}
          />
        </View>
      )}
      <View
        style={[
          ui.row,
          {
            borderRadius: 11,
            borderWidth: 1,
            borderColor: p.line,
            overflow: "hidden",
          },
        ]}
      >
        {[copy.timeline[l], copy.calendar[l]].map((label, i) => {
          const active = calendar === (i === 1);
          return (
            <Pressable
              key={label}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setCalendar(i === 1)}
              style={{
                flex: 1,
                minHeight: 42,
                justifyContent: "center",
                backgroundColor: active ? p.button : "transparent",
                borderRadius: 10,
              }}
            >
              <Text
                style={[
                  ui.label,
                  { textAlign: "center", color: active ? "white" : p.ink },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        key={calendar ? "calendar" : "timeline"}
        data={shown}
        keyExtractor={item => item.eventId}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
        ListHeaderComponent={
          calendar ? (
            <View style={{ marginTop: 12 }}>
              <View style={ui.space}>
                <Tool
                  label={copy.prev[l]}
                  icon="chevron-left"
                  onPress={() => setDate(date.subtract(1, "month"))}
                />
                <Text style={[ui.section, { color: p.ink }]}>
                  {date.locale(locales[l]).format("MMMM YYYY")}
                </Text>
                <Tool
                  label={copy.next[l]}
                  icon="chevron-right"
                  onPress={() => setDate(date.add(1, "month"))}
                />
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {Array.from({ length: 7 }, (_, i) => (
                  <Text
                    key={i}
                    style={{
                      width: "14.285%",
                      textAlign: "center",
                      color: p.dim,
                      paddingVertical: 7,
                      fontSize: 12,
                    }}
                  >
                    {dayjs().day(i).locale(locales[l]).format("dd")}
                  </Text>
                ))}
                {calendarDays(date).map((day, i) => {
                  const active = day?.isSame(date, "day"),
                    logged = !!day && days.has(day.format("YYYY-MM-DD"));
                  return (
                    <Pressable
                      key={i}
                      disabled={!day}
                      accessibilityRole="button"
                      accessibilityLabel={day
                        ?.locale(locales[l])
                        .format("D MMMM YYYY")}
                      accessibilityState={{ selected: !!active }}
                      onPress={() => day && setDate(day)}
                      style={{
                        width: "14.285%",
                        height: 44,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {!!day && (
                        <View
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 22,
                            backgroundColor: active
                              ? p.button
                              : day.isSame(dayjs(), "day")
                              ? p.soft
                              : "transparent",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{
                              color: active ? "white" : p.ink,
                              fontSize: 15,
                            }}
                          >
                            {day.date()}
                          </Text>
                          {logged && (
                            <View
                              style={{
                                position: "absolute",
                                bottom: 3,
                                height: 5,
                                width: 5,
                                borderRadius: 3,
                                backgroundColor: active ? "white" : p.accent,
                              }}
                            />
                          )}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <LogComponent log={item} onOpen={() => setSelected(item.eventId)} />
        )}
        ListEmptyComponent={
          <Empty
            icon={calendar ? "calendar" : "layers"}
            title={
              search
                ? copy.none[l]
                : calendar
                ? copy.noDay[l]
                : localization.ClosetHistoryEmpty[l]
            }
          >
            {!search && (
              <Action
                label={copy.log[l]}
                onPress={() =>
                  nav.navigate("ItemSelector", {
                    date: calendar ? date.toISOString() : undefined,
                  })
                }
              />
            )}
          </Empty>
        }
      />
      <LogSheet
        log={logs.find(x => x.eventId === selected)}
        close={() => setSelected("")}
      />
      <Sheet
        title={copy.filter[l]}
        open={showSort}
        close={() => setShowSort(false)}
      >
        {options.map(([key, text]) => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: key === sort }}
            onPress={() => {
              setSort(key);
              setShowSort(false);
            }}
            style={[
              ui.space,
              { minHeight: 54, borderTopWidth: 1, borderColor: p.line },
            ]}
          >
            <Text style={[ui.label, { color: p.ink }]}>{text[l]}</Text>
            {sort === key && <Icon name="check" color={p.accent} size={20} />}
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}
