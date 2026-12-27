import { photoUri } from "../utils/cutout";
import { View, Image, Text, Pressable } from "react-native";
import { layoutFinder } from "../utils/data";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { thumbnailGridStyles } from "./thumbnailGridStyles";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

export const SelectionItemBox = ({
  image,
  primary,
  secondary,
  tertiary,
  name,
  type,
  id,
  setSelectedIdCollector,
  selectedIdCollector,
}: {
  image: string;
  name: string;
  primary: string;
  secondary: string;
  tertiary: string;
  type: string;
  id: string;
  setSelectedIdCollector: Dispatch<SetStateAction<string[]>>;
  selectedIdCollector: string[];
}) => {
  const [isSelected, setIsSelected] = useState(
    selectedIdCollector.includes(id),
  );

  useEffect(() => {
    if (isSelected) {
      setSelectedIdCollector(prevArray => [...prevArray, id]);
    } else {
      setSelectedIdCollector(prevArray =>
        prevArray.filter(item => isSelected || item !== id),
      );
    }
  }, [isSelected]);

  const storedCatTypes = useSelector(
    (state: RootState) => state.CategoryList.CategoryCustomTypes,
  );
  const combinedCustomTypes = storedCatTypes?.flatMap(x => x?.customTypes ?? []) ?? [];

  return (
    <Pressable
      onPress={() => {
        setIsSelected(!isSelected);
      }}
      style={thumbnailGridStyles.tile}
    >
      {(!image || selectedIdCollector.includes(id)) && <Image
        style={{ resizeMode: "contain" }}
        className="w-full h-full absolute z-20 rounded-lg"
        source={
          selectedIdCollector.includes(id)
            ? require("../assets/images/layoutSelection.png")
            : layoutFinder(type, combinedCustomTypes)
        }
      />}
      <Text
        style={thumbnailGridStyles.label}
        numberOfLines={2}
      >
        {name}
      </Text>
      {image !== "" ? (
        <Image
          style={thumbnailGridStyles.photo}
          source={{ uri: photoUri(image) }}
        />
      ) : (
        <View className="flex flex-row w-full h-full rounded-lg">
          <View
            className="w-1/3 h-full rounded-l-lg"
            style={{ backgroundColor: primary }}
          ></View>
          <View
            className="w-1/3 h-full"
            style={{ backgroundColor: secondary }}
          ></View>
          <View
            className="w-1/3 h-full rounded-r-lg"
            style={{ backgroundColor: tertiary }}
          ></View>
        </View>
      )}
    </Pressable>
  );
};
