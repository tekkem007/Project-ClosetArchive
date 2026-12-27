import { View, Text, Pressable, ScrollView } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { ThemeView } from "../../components/ThemeView";
import { BackButton } from "../../components/BackButton";
import { ui, useLang, usePalette } from "../../components/Wardrobe";
import { copy } from "../../utils/wardrobe";
import { localization } from "../../utils/localization";
export function ModeScreen({ route, navigation }: any) {
  const { selectedCategory, screenName } = route.params;
  const l = useLang(),
    p = usePalette();
  return (
    <ThemeView>
      <BackButton pageTitle={copy.addItem[l]} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }}>
        {[
          [screenName, "image", localization.addSingleItem[l]],
          ["BulkModeForm", "copy", localization.addMultiItems[l]],
        ].map(([screen, icon, label]) => (
          <Pressable
            key={screen}
            accessibilityRole="button"
            style={[
              ui.row,
              {
                gap: 16,
                minHeight: 100,
                padding: 18,
                borderWidth: 1,
                borderColor: p.line,
                borderRadius: 15,
              },
            ]}
            onPress={() => navigation.navigate(screen, { selectedCategory })}
          >
            <View
              style={[ui.icon, { borderRadius: 14, backgroundColor: p.soft }]}
            >
              <Icon name={icon} size={24} color={p.accent} />
            </View>
            <Text style={[ui.label, { color: p.ink, flex: 1 }]}>{label}</Text>
            <Icon name="chevron-right" size={20} color={p.ink} />
          </Pressable>
        ))}
      </ScrollView>
    </ThemeView>
  );
}
