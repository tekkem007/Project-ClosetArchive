import { StyleSheet } from "react-native";

// Two large cards per row on phones, with a width cap so tablets can
// fit more columns without stretching thumbnails excessively.
export const thumbnailGridStyles = StyleSheet.create({
  grid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    paddingHorizontal: 4,
  },
  cell: {
    width: "50%",
    maxWidth: 240,
    padding: 4,
    alignItems: "stretch",
  },
  tile: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  photo: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
    backgroundColor: "rgba(124, 139, 161, 0.16)",
  },
  label: {
    position: "absolute",
    zIndex: 10,
    textAlign: "center",
    fontWeight: "500",
    fontSize: 14,
    color: "white",
    width: "100%",
    bottom: 0,
    paddingHorizontal: 4,
    paddingVertical: 4,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
  },
});
