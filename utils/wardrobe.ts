import dayjs from "dayjs";
import "dayjs/locale/ar";
import "dayjs/locale/es";
import "dayjs/locale/it";
import type { item, logsType } from "../redux/itemsSlice";
import type { SettingsType } from "../redux/settingsSlice";

export const copy = {
  missing: [
    "Item unavailable",
    "القطعة غير متوفرة",
    "Prenda no disponible",
    "Capo non disponibile",
  ],
  closet: ["Closet", "خزانتي", "Armario", "Armadio"],
  outfits: ["Outfits", "إطلالات", "Looks", "Outfit"],
  laundry: ["Laundry", "الغسيل", "Lavado", "Bucato"],
  stats: ["Stats", "إحصاءات", "Datos", "Dati"],
  all: ["All", "الكل", "Todo", "Tutto"],
  add: ["Add", "إضافة", "Añadir", "Aggiungi"],
  addItem: ["Add clothing", "أضف ملابس", "Añadir ropa", "Aggiungi capi"],
  log: ["Log outfit", "سجل إطلالة", "Registrar look", "Registra outfit"],
  edit: ["Edit", "تعديل", "Editar", "Modifica"],
  search: [
    "Search your closet",
    "ابحث في خزانتك",
    "Buscar en tu armario",
    "Cerca nel tuo armadio",
  ],
  filter: [
    "Sort & filter",
    "ترتيب وتصفية",
    "Ordenar y filtrar",
    "Ordina e filtra",
  ],
  layout: [
    "Change grid size",
    "تغيير حجم الشبكة",
    "Cambiar cuadrícula",
    "Cambia griglia",
  ],
  timeline: ["Timeline", "السجل", "Historial", "Cronologia"],
  calendar: ["Calendar", "التقويم", "Calendario", "Calendario"],
  worn: ["Times worn", "مرات الارتداء", "Veces usado", "Volte indossato"],
  last: ["Last worn", "آخر ارتداء", "Último uso", "Ultimo utilizzo"],
  never: ["Never worn", "لم يُلبس بعد", "Sin usar", "Mai indossato"],
  recent: [
    "Recent outfits",
    "أحدث الإطلالات",
    "Looks recientes",
    "Outfit recenti",
  ],
  today: ["Today", "اليوم", "Hoy", "Oggi"],
  yesterday: ["Yesterday", "أمس", "Ayer", "Ieri"],
  empty: [
    "Your closet is empty",
    "خزانتك فارغة",
    "Tu armario está vacío",
    "Il tuo armadio è vuoto",
  ],
  none: ["No matches", "لا توجد نتائج", "Sin resultados", "Nessun risultato"],
  noDay: [
    "No outfits on this day",
    "لا توجد إطلالات لهذا اليوم",
    "No hay looks para este día",
    "Nessun outfit in questa data",
  ],
  clean: ["All caught up", "لا يوجد غسيل", "Todo limpio", "Tutto pulito"],
  off: [
    "Laundry reminders are off",
    "تذكيرات الغسيل متوقفة",
    "Avisos de lavado desactivados",
    "Promemoria disattivati",
  ],
  washed: ["Mark washed", "تم الغسل", "Marcar lavado", "Segna lavato"],
  items: ["Items", "القطع", "Prendas", "Capi"],
  categories: ["Categories", "الفئات", "Categorías", "Categorie"],
  month: [
    "Most worn this month",
    "الأكثر ارتداءً هذا الشهر",
    "Más usados este mes",
    "Più indossati del mese",
  ],
  top: ["Most worn overall", "الأكثر ارتداءً", "Más usados", "Più indossati"],
  prev: ["Previous month", "الشهر السابق", "Mes anterior", "Mese precedente"],
  next: ["Next month", "الشهر التالي", "Mes siguiente", "Mese successivo"],
  details: [
    "Outfit details",
    "تفاصيل الإطلالة",
    "Detalles del look",
    "Dettagli outfit",
  ],
};
export const locales = ["en", "ar", "es", "it"];
// The original app stores ISO timestamps as JSON strings, including quotes.
export const eventDay = (log: logsType) =>
  dayjs(log.eventDate?.replace(/^"|"$/g, "") || null);
export function history(logs: logsType[], ids: string[] = [], now = dayjs()) {
  const selected = new Set(ids);
  return logs
    .filter(
      log =>
        selected.has(log.eventId) && eventDay(log).valueOf() <= now.valueOf(),
    )
    .sort((a, b) => eventDay(b).valueOf() - eventDay(a).valueOf());
}
export function when(log: logsType | undefined, lang: number, now = dayjs()) {
  if (!log) return copy.never[lang];
  const day = eventDay(log).locale(locales[lang]);
  const days = now.startOf("day").diff(day.startOf("day"), "day");
  if (days === 0) return copy.today[lang];
  if (days === 1) return copy.yesterday[lang];
  if (days > 1 && days < 8)
    return [
      days + " days ago",
      "قبل " + days + " أيام",
      "Hace " + days + " días",
      days + " giorni fa",
    ][lang];
  return day.format(day.year() === now.year() ? "D MMM" : "D MMM YYYY");
}
export function calendarDays(month: dayjs.Dayjs) {
  const first = month.startOf("month");
  return Array.from({ length: first.day() + first.daysInMonth() }, (_, i) =>
    i < first.day() ? null : first.date(i - first.day() + 1),
  );
}
export function due(item: item, settings: SettingsType) {
  return (
    settings.enableLaundry &&
    (item.laundryable ?? true) &&
    (item.laundryCounter ?? 0) >=
      (item.overrideMaxLaundry ? item.maxLaundryNumber : settings.laundryNumber)
  );
}
export function ranked(
  items: item[],
  logs: logsType[],
  monthOnly: boolean,
  now = dayjs(),
) {
  const ids = new Set(
    logs
      .filter(
        l =>
          eventDay(l).valueOf() <= now.valueOf() &&
          (!monthOnly || eventDay(l).isSame(now, "month")),
      )
      .map(l => l.eventId),
  );
  return items
    .map(piece => ({
      piece,
      count: (piece.logIds ?? []).filter(id => ids.has(id)).length,
    }))
    .filter(x => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}
