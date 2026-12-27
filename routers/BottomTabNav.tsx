import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from "@react-navigation/bottom-tabs";
import { View, Text, Pressable } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { HomeBottom } from "../screens/bottomNav/HomeBottom";
import { OutfitLog } from "../screens/bottomNav/OutfitLog";
import { AddNewCloths } from "../screens/bottomNav/AddNewCloths";
import { Laundry } from "../screens/bottomNav/Laundry";
import { ClosetInfo } from "../screens/stackNav/ClosetInfo";
import { useLang, usePalette } from "../components/Wardrobe";
import { copy, due } from "../utils/wardrobe";
const Tab = createBottomTabNavigator();
function Bar({ state, navigation }: BottomTabBarProps) {
  const l = useLang(),
    p = usePalette();
  const reminder = useSelector((s: RootState) =>
    s.itemsList.items.some(piece => due(piece, s.settings)),
  );
  const tabs = [
    ["hanger", copy.closet[l]],
    ["layers-outline", copy.outfits[l]],
    ["washing-machine", copy.laundry[l]],
    ["chart-bar", copy.stats[l]],
  ];
  const buttons = state.routes.map((route, i) => {
    const selected = i === state.index,
      color = selected ? p.accent : p.ink;
    const [icon, title] = tabs[i];
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        onPress={() => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!selected && !event.defaultPrevented)
            navigation.navigate(route.name);
        }}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
        }}
      >
        <Icon size={25} name={icon} color={color} />
        {i === 2 && reminder && (
          <View
            style={{
              position: "absolute",
              top: 8,
              right: "22%",
              backgroundColor: p.accent,
              width: 8,
              height: 8,
              borderRadius: 5,
            }}
          />
        )}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: 12, fontWeight: selected ? "700" : "400", color }}
        >
          {title}
        </Text>
      </Pressable>
    );
  });
  return (
    <View
      style={{
        backgroundColor: p.bg,
        flexDirection: l === 1 ? "row-reverse" : "row",
        height: 68,
        borderTopWidth: 1,
        borderColor: p.line,
      }}
    >
      {buttons.slice(0, 2)}
      <AddNewCloths go={route => navigation.navigate(route)} />
      {buttons.slice(2)}
    </View>
  );
}
export default function MyTabs() {
  return (
    <Tab.Navigator
      tabBar={props => <Bar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Closet" component={HomeBottom} />
      <Tab.Screen name="Outfits" component={OutfitLog} />
      <Tab.Screen name="Laundry" component={Laundry} />
      <Tab.Screen name="Stats" component={ClosetInfo} />
    </Tab.Navigator>
  );
}
