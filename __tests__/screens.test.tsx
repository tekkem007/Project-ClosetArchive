import renderer, { act } from "react-test-renderer";
import { TextInput } from "react-native";
import { HomeBottom } from "../screens/bottomNav/HomeBottom";
import { ItemDetail } from "../screens/stackNav/ItemDetail";
import { ItemSelector } from "../screens/stackNav/ItemSelector";
import { OutfitLog } from "../screens/bottomNav/OutfitLog";
import { Laundry } from "../screens/bottomNav/Laundry";
import { ClosetInfo } from "../screens/stackNav/ClosetInfo";
import { AddNewCloths } from "../screens/bottomNav/AddNewCloths";
import { ItemBox } from "../components/ItemBox";
import { SelectionItemBox } from "../components/SelectionItemBox";
import { Action, Tool } from "../components/Wardrobe";

const mockNavigation = {
  navigate: jest.fn(),
  push: jest.fn(),
  goBack: jest.fn(),
};
const mockDispatch = jest.fn();
const mockState = {
  settings: { language: 0, enableLaundry: true, laundryNumber: 3 },
  CategoryList: { Categories: [], CategoryCustomTypes: [] },
  itemsList: {
    items: [
      {
        id: "a",
        name: "Linen shirt",
        type: "Shirt",
        category: 0,
        image: "UklGRabc",
        logIds: ["dinner"],
        laundryCounter: 3,
        collection: ["travel", "work"],
      },
      {
        id: "b",
        name: "Loafers",
        type: "Shoes",
        category: 2,
        image: "",
        logIds: [],
        laundryCounter: 0,
      },
    ],
    collectionTags: [
      { label: "Travel", value: "travel", isOpen: true },
      { label: "Work", value: "work", isOpen: true },
    ],
    logs: [
      {
        eventDate: JSON.stringify(new Date()),
        eventName: "Dinner out",
        eventId: "dinner",
      },
    ],
  },
};
jest.mock("react-redux", () => ({
  useSelector: (fn: any) => fn(mockState),
  useDispatch: () => mockDispatch,
}));
jest.mock("@react-navigation/native", () => ({
  useNavigation: () => mockNavigation,
}));
jest.mock("react-native-vector-icons/Feather", () => "Feather");
jest.mock(
  "react-native-vector-icons/MaterialCommunityIcons",
  () => "MaterialIcon",
);
jest.mock("../screens/bottomNav/HomeFilterPanel", () => () => null);
jest.mock("react-native-get-random-values", () => ({}));
jest.mock("nanoid", () => ({ nanoid: () => "test" }));
jest.mock("react-native-blob-util", () => ({}));
jest.mock("@bam.tech/react-native-image-resizer", () => ({}));

let tree: renderer.ReactTestRenderer;
function render(screen: React.ReactElement) {
  act(() => {
    tree = renderer.create(screen);
  });
  return tree.root;
}
afterEach(() => {
  act(() => tree?.unmount());
  jest.clearAllMocks();
});
it("searches the closet, toggles large view and opens a real item", () => {
  const root = render(<HomeBottom />);
  act(() => root.findByType(TextInput).props.onChangeText("loaf"));
  expect(root.findAllByType(ItemBox)).toHaveLength(1);
  act(() =>
    root
      .findAllByType(Tool)
      .find(x => x.props.label === "Change grid size")!
      .props.onPress(),
  );
  const photo = root.findByType(ItemBox);
  expect(photo.props.piece.id).toBe("b");
  act(() =>
    photo
      .findAll(
        x => x.props.accessibilityRole === "button" && !!x.props.onPress,
      )[0]
      .props.onPress(),
  );
  expect(mockNavigation.navigate).toHaveBeenCalledWith("ItemDetail", {
    id: "b",
  });
});
it("opens log outfit with the garment preselected and synchronizes duplicate entries", () => {
  let root = render(
    <ItemDetail route={{ params: { id: "a" } }} navigation={mockNavigation} />,
  );
  act(() => root.findByType(Action).props.onPress());
  expect(mockNavigation.navigate).toHaveBeenCalledWith("ItemSelector", {
    id: "a",
  });
  act(() => tree.unmount());
  root = render(<ItemSelector route={{ params: { id: "a" } }} />);
  const choices = () =>
    root.findAllByType(SelectionItemBox).filter(x => x.props.piece.id === "a");
  expect(choices().map(x => x.props.selected)).toEqual([true, true]);
  act(() => choices()[0].props.toggle());
  expect(choices().map(x => x.props.selected)).toEqual([false, false]);
  act(() => choices()[1].props.toggle());
  act(() => root.findByType(Action).props.onPress());
  expect(mockNavigation.navigate).toHaveBeenCalledWith("EventLogForm", {
    selectedIDs: ["a"],
    date: undefined,
  });
});
it("switches between timeline and calendar without losing today’s entry", () => {
  const root = render(<OutfitLog />);
  const calendar = root.findAll(
    x =>
      x.props.accessibilityRole === "tab" &&
      !x.props.accessibilityState.selected &&
      !!x.props.onPress,
  )[0];
  act(() => calendar.props.onPress());
  expect(
    root.findAllByType(Tool).some(x => x.props.label === "Next month"),
  ).toBe(true);
  expect(
    root.findAll(node => node.props.children === "Dinner out").length,
  ).toBeGreaterThan(0);
});
it("shows only due laundry, with a working wash action", () => {
  const root = render(<Laundry />);
  expect(root.findByType(ItemBox).props.piece.id).toBe("a");
  act(() => root.findByType(Action).props.onPress());
  expect(mockDispatch.mock.calls[0][0].payload.selectedId).toBe("a");
});
it("renders stats and shows all add shortcuts", () => {
  render(<ClosetInfo />);
  expect(JSON.stringify(tree.toJSON())).toContain("Most worn overall");
  act(() => tree.unmount());
  const root = render(<AddNewCloths go={mockNavigation.navigate} />);
  act(() =>
    root
      .findAll(
        x => x.props.accessibilityLabel === "Add" && !!x.props.onPress,
      )[0]
      .props.onPress(),
  );
  const add = JSON.stringify(tree.toJSON());
  expect(add).toContain("Log outfit");
  expect(add).toContain("Add clothing");
  expect(add).toContain("Collection");
});

it("offers a way back to the closet when the item route has no ID", () => {
  const popTo = jest.fn();
  const root = render(<ItemDetail route={{}} navigation={{ popTo }} />);
  act(() => root.findByType(Action).props.onPress());
  expect(popTo).toHaveBeenCalledWith("StackNavHome", { screen: "Closet" });
});
