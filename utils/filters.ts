import { item, logsType } from "../redux/itemsSlice";
import { categorizeColor } from "./colors";

function desc(array: any[], sub: string) {
  array.sort((a, b) => {
    if (a[`${sub}`] > b[`${sub}`]) {
      return -1;
    }
    if (a[`${sub}`] < b[`${sub}`]) {
      return 1;
    }
    return 0;
  });
}
function asc(array: any[], sub: string) {
  array.sort((a, b) => {
    if (a[`${sub}`] < b[`${sub}`]) {
      return -1;
    }
    if (a[`${sub}`] > b[`${sub}`]) {
      return 1;
    }
    return 0;
  });
}

function nameAsc(array: any[], sub: string) {
  array.sort((a, b) => {
    const nameA = a[`${sub}`].toUpperCase(); // Convert names to uppercase for case-insensitive sorting
    const nameB = b[`${sub}`].toUpperCase();

    if (nameA < nameB) {
      return -1;
    }
    if (nameA > nameB) {
      return 1;
    }
    return 0;
  });
}
function nameDesc(array: any[], sub: string) {
  array.sort((a, b) => {
    const nameA = a[`${sub}`].toUpperCase();
    const nameB = b[`${sub}`].toUpperCase();

    if (nameA > nameB) {
      return -1;
    }
    if (nameA < nameB) {
      return 1;
    }
    return 0;
  });
}

export function LogFilter(
  sortValue: string,
  array: logsType[],
  search: string,
) {
  let newArray = array.filter(x =>
    x.eventName.toLowerCase().includes(search.toLowerCase()),
  );
  switch (sortValue) {
    //lastAdded
    case "LA":
      desc(newArray, "logTime");
      break;
    case "NA":
      nameAsc(newArray, "eventName");
      break;
    case "ND":
      nameDesc(newArray, "eventName");
      break;
    case "DA":
      asc(newArray, "eventDate");
      break;
    case "DD":
      desc(newArray, "eventDate");
      break;
  }
  return newArray;
}

export type SortValuesType = {
  sortValue: string;
  categories: number[];
  types: string[];
  season: string;
  colors: string[];
};
export function HomeFilter(
  filters: SortValuesType,
  array: item[] | item[][],
  is2D: boolean,
): item[] | item[][] {
  if (is2D)
    return (array as item[][]).map(
      group => HomeFilter(filters, group, false) as item[],
    );
  const matches = (array as item[]).filter(
    piece =>
      (!filters.categories.length ||
        filters.categories.includes(piece.category)) &&
      (!filters.types.length || filters.types.includes(piece.type)) &&
      (!filters.season || filters.season === piece.season) &&
      (!filters.colors.length ||
        [piece.primaryColor, piece.secondaryColor, piece.tertiaryColor].some(
          color => !!color && filters.colors.includes(categorizeColor(color)),
        )),
  );
  switch (filters.sortValue) {
    case "NA":
      nameAsc(matches, "name");
      break;
    case "ND":
      nameDesc(matches, "name");
      break;
    case "PDA":
      asc(matches, "purchaseDate");
      break;
    case "PDD":
      desc(matches, "purchaseDate");
      break;
    case "LA":
      matches.reverse();
      break;
  }
  return matches;
}

export function filterCollectionsBySearch(array: item[][], search: string) {
  if (!search) return array;
  const searchLower = search.toLowerCase();
  return array.map(collection =>
    collection.filter(x => x.name.toLowerCase().includes(searchLower)),
  );
}

export function filterItemsBySearch(array: item[], search: string) {
  if (!search) return array;
  const searchLower = search.toLowerCase();
  return array.filter(x => x.name.toLowerCase().includes(searchLower));
}
