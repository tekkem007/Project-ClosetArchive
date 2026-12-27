import { photoUri } from "../utils/cutout";
import {
  View,
  Image,
  Text,
  TouchableWithoutFeedback,
  StyleSheet,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { layoutFinder } from "../utils/data";
import useHeatmap from "../hooks/useHeatmap";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { thumbnailGridStyles } from "./thumbnailGridStyles";

export const ItemBox = ({
  image,
  primary,
  secondary,
  tertiary,
  name,
  type,
  id,
  logs,
}: {
  image: string;
  name: string;
  primary: string;
  secondary: string;
  tertiary: string;
  type: string;
  id: string;
  logs: string[];
}) => {
  const scaleDownAnimation = useSharedValue(1);
  const navigation = useNavigation<any>();
  function navToEdit() {
    navigation.navigate("ItemForm", {
      editingIndex: id,
    });
  }
  const scaleHandler = Gesture.Tap()
    .onBegin(() => {
      "worklet";
      scaleDownAnimation.value = withSpring(0.8);
    })
    .onFinalize(() => {
      "worklet";
      scaleDownAnimation.value = withSpring(1);
    })
    .onEnd(() => {
      "worklet";
    });
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleDownAnimation.value }],
  }));
  const handleTap = () => {
    // Handle the tap event here
    // You can add your animation logic or navigation logic here
    navToEdit();
  };
  const HeatBorderColor = useHeatmap(logs);
  const storedSettings = useSelector((state: RootState) => state.settings);
  const storedCatTypes = useSelector(
    (state: RootState) => state.CategoryList.CategoryCustomTypes,
  );
  const combinedCustomTypes = storedCatTypes?.flatMap(x => x?.customTypes ?? []) ?? [];
  return (
    <TouchableWithoutFeedback onPress={handleTap}>
      <Animated.View style={[styles.wrapper, animatedStyle]}>
        <GestureDetector gesture={scaleHandler}>
          <View style={thumbnailGridStyles.tile}>
            <View
              pointerEvents="none"
              style={[
                styles.heatBorder,
                {
                  borderColor: storedSettings.enableHeatMap
                    ? HeatBorderColor
                    : "transparent",
                  borderWidth: storedSettings.enableHeatMap ? 4 : 0,
                },
              ]}
            />
            {!image && (
              <Image source={layoutFinder(type, combinedCustomTypes)} style={styles.overlaySprite} />
            )}
            <Text
              style={thumbnailGridStyles.label}
              numberOfLines={2}
            >
              {name}
            </Text>

            {image !== "" ? (
              <Image
                source={{ uri: photoUri(image) }}
                style={thumbnailGridStyles.photo}
              />
            ) : (
              <View style={styles.colorStripContainer}>
                <View
                  style={[
                    styles.colorStrip,
                    styles.leftRounded,
                    { backgroundColor: primary },
                  ]}
                />
                <View
                  style={[styles.colorStrip, { backgroundColor: secondary }]}
                />
                <View
                  style={[
                    styles.colorStrip,
                    styles.rightRounded,
                    { backgroundColor: tertiary },
                  ]}
                />
              </View>
            )}
          </View>
        </GestureDetector>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  heatBorder: { ...StyleSheet.absoluteFillObject, zIndex: 20, borderRadius: 8 },
  overlaySprite: {
    position: "absolute",
    zIndex: 20,
    borderRadius: 8,
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  colorStripContainer: {
    width: "100%",
    height: "100%",
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
  },
  colorStrip: {
    flex: 1,
    height: "100%",
  },
  leftRounded: {
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  rightRounded: {
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
});
