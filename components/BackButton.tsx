import { useNavigation } from "@react-navigation/native";
import { Keyboard, View, Text } from "react-native";
import { ui, Tool, usePalette, useLang } from "./Wardrobe";
import { localization } from "../utils/localization";

export function BackButton({ pageTitle }: { pageTitle?: string }) {
  const nav = useNavigation<any>(),
    p = usePalette(),
    l = useLang();
  return (
    <View
      style={[
        ui.row,
        { minHeight: 60, paddingHorizontal: 7, paddingRight: 53 },
      ]}
    >
      <Tool
        icon="arrow-left"
        label={localization.Close[l]}
        onPress={() => {
          Keyboard.dismiss();
          nav.goBack();
        }}
      />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityRole="header"
        style={[ui.section, { textAlign: "center", flex: 1, color: p.ink }]}
      >
        {pageTitle}
      </Text>
    </View>
  );
}
