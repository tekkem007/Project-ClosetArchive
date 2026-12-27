import { photoUri } from "../utils/cutout";
import { Dispatch, SetStateAction, useState } from "react";
import { Pressable, Image, Text, View } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useLang, usePalette, ui, Sheet } from "./Wardrobe";
import { localization } from "../utils/localization";
export function ImageViewer({
  imageUrl,
  setImageModalVisible,
}: {
  imageUrl: string;
  setImageModalVisible: Dispatch<SetStateAction<boolean>>;
}) {
  const [full, setFull] = useState(false),
    p = usePalette(),
    l = useLang();
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={localization.import_image[l]}
        onLongPress={() => imageUrl && setFull(true)}
        onPress={() => setImageModalVisible(true)}
        style={{
          width: "100%",
          height: imageUrl ? 224 : 148,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 18,
          overflow: "hidden",
          backgroundColor: p.photo,
          gap: 10,
        }}
      >
        {imageUrl ? (
          <>
            <Image
              source={{ uri: photoUri(imageUrl) }}
              resizeMode="contain"
              style={{ width: "100%", height: "100%" }}
            />
            <View
              style={[
                ui.icon,
                {
                  position: "absolute",
                  bottom: 12,
                  right: 12,
                  backgroundColor: p.bg,
                  borderRadius: 24,
                },
              ]}
            >
              <Icon name="camera" size={20} color={p.accent} />
            </View>
          </>
        ) : (
          <>
            <Icon name="camera" color={p.accent} size={30} />
            <Text style={[ui.label, { color: p.ink }]}>
              {localization.import_image[l]}
            </Text>
          </>
        )}
      </Pressable>
      {full && (
        <Sheet
          open
          close={() => setFull(false)}
          title={localization.import_image[l]}
        >
          <Image
            source={{ uri: photoUri(imageUrl) }}
            resizeMode="contain"
            style={{ width: "100%", aspectRatio: 0.85 }}
          />
        </Sheet>
      )}
    </>
  );
}
