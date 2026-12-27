import { View, Text, Pressable } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useState } from "react";
import { ui, Sheet, usePalette, useLang } from "../../components/Wardrobe";
import { copy } from "../../utils/wardrobe";
import { localization } from "../../utils/localization";
export function AddNewCloths({ go }: { go: (screen: string) => void }) {
  const [open, setOpen] = useState(false);
  const p = usePalette(),
    l = useLang();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Pressable
        accessibilityLabel={copy.add[l]}
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={[ui.icon, { borderRadius: 25, backgroundColor: p.button }]}
      >
        <Icon name="plus" color="white" size={26} />
      </Pressable>
      <Sheet open={open} close={() => setOpen(false)} title={copy.add[l]}>
        {[
          [copy.addItem[l], "shopping-bag", "Category"],
          [copy.log[l], "layers", "ItemSelector"],
          [localization.Add_a_collection[l], "folder-plus", "CollectionForm"],
        ].map(([label, icon, route]) => (
          <Pressable
            key={route}
            accessibilityRole="button"
            style={[
              ui.row,
              {
                gap: 16,
                minHeight: 68,
                borderTopWidth: 1,
                borderColor: p.line,
              },
            ]}
            onPress={() => {
              setOpen(false);
              go(route);
            }}
          >
            <Icon name={icon} size={23} color={p.accent} />
            <Text style={[ui.label, { flex: 1, color: p.ink }]}>{label}</Text>
            <Icon name="chevron-right" color={p.dim} size={20} />
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}
