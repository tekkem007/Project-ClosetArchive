import dayjs from "dayjs";
import type { item, logsType } from "../redux/itemsSlice";
import type { SettingsType } from "../redux/settingsSlice";
import {
  calendarDays,
  copy,
  due,
  history,
  ranked,
  when,
} from "../utils/wardrobe";
import { HomeFilter } from "../utils/filters";

const now = dayjs("2026-12-27T01:00:00");
const event = (eventId: string, at: string) => ({
  eventDate: JSON.stringify(dayjs(at).toDate()),
  eventId,
  eventName: eventId,
  logTime: at,
});
const events: logsType[] = [
  event("old", "2026-11-01"),
  event("new", "2026-12-26T23:59:00"),
  event("later", "2027-01-01"),
  event("older", "2026-10-04"),
  event("third", "2026-12-25"),
];
const a = {
  id: "a",
  name: "Tee",
  category: 0,
  logIds: ["old", "new", "older"],
  laundryCounter: 3,
} as item;
const b = {
  id: "b",
  name: "Jeans",
  category: 1,
  logIds: ["new", "third", "later"],
} as item;

it("calculates last wear by local date, excluding future and unrelated events", () => {
  const wears = history(events, ["new", "old", "later", "removed"], now);
  expect(wears.map(x => x.eventId)).toEqual(["new", "old"]);
  expect(when(wears[0], 0, now)).toBe("Yesterday");
  expect(when(undefined, 0, now)).toBe("Never worn");
  expect(when(events[4], 0, now)).toBe("2 days ago");
});
it("aligns the calendar to weekdays and includes leap day", () => {
  const feb = calendarDays(dayjs("2024-02-14"));
  expect(feb.slice(0, 4)).toEqual([null, null, null, null]);
  expect(feb[4]?.date()).toBe(1);
  expect(feb[feb.length - 1]?.date()).toBe(29);
});
it("uses monthly and lifetime counts separately", () => {
  expect(ranked([a, b], events, true, now)[0]).toEqual({ piece: b, count: 2 });
  expect(ranked([a, b], events, false, now)[0]).toEqual({ piece: a, count: 3 });
});
it("honors per-garment laundry thresholds and exclusions", () => {
  const prefs = { laundryNumber: 5, enableLaundry: true } as SettingsType;
  expect(due(a, prefs)).toBe(false);
  const piece = { ...a, overrideMaxLaundry: true, maxLaundryNumber: 3 };
  expect(due(piece, prefs)).toBe(true);
  expect(due({ ...piece, laundryable: false }, prefs)).toBe(false);
  expect(due(piece, { ...prefs, enableLaundry: false })).toBe(false);
});
it("filters real categories, safely skips unset colors and never changes the store order", () => {
  const shirt = { ...a, primaryColor: "#ffffff" };
  const filters = {
    sortValue: "LA",
    colors: [],
    categories: [],
    season: "",
    types: [],
  };
  const items = [shirt, b];
  expect(HomeFilter(filters, items, false)).toEqual([b, shirt]);
  expect(HomeFilter({ ...filters, categories: [0] }, items, false)).toEqual([
    shirt,
  ]);
  expect(HomeFilter({ ...filters, colors: ["white"] }, items, false)).toEqual([
    shirt,
  ]);
  expect(items).toEqual([shirt, b]);
});
it("provides every new control in all four languages", () =>
  Object.values(copy).forEach(labels =>
    expect(labels.filter(Boolean)).toHaveLength(4),
  ));
