import { StyleSheet } from "react-native";
import { thumbnailGridStyles } from "../components/thumbnailGridStyles";

describe("large outfit thumbnails", () => {
  const grid = StyleSheet.flatten(thumbnailGridStyles.grid);
  const cell = StyleSheet.flatten(thumbnailGridStyles.cell);
  const tile = StyleSheet.flatten(thumbnailGridStyles.tile);
  const photo = StyleSheet.flatten(thumbnailGridStyles.photo);

  it("wraps into a two-column grid on phones", () => {
    expect(grid.flexDirection).toBe("row");
    expect(grid.flexWrap).toBe("wrap");
    expect(cell.width).toBe("50%");
    expect(tile.width).toBe("100%");
    expect(tile.aspectRatio).toBe(1);
  });

  it("provides larger tiles even on a narrow phone", () => {
    // Allow for the closet's outer padding and the grid's inner padding.
    const availableWidth = 320 - 40 - 2 * Number(grid.paddingHorizontal);
    const thumbnailWidth = availableWidth / 2 - 2 * Number(cell.padding);
    expect(thumbnailWidth).toBeGreaterThan(2 * 64 - 1);
  });

  it("caps cell widths on wide screens and avoids cropping clothing photos", () => {
    expect(cell.maxWidth).toBe(240);
    expect(photo.resizeMode).toBe("contain");
  });
});
