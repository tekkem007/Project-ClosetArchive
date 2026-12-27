jest.mock("react-native-get-random-values", () => ({}));
jest.mock("nanoid", () => ({ nanoid: () => "mock-item" }));
jest.mock("react-native-blob-util", () => ({fs: {readFile: jest.fn(), unlink: jest.fn()}}));
jest.mock("@bam.tech/react-native-image-resizer", () => ({createResizedImage: jest.fn()}));

import reducer, {addItem, updateItem, importItems} from "../redux/itemsSlice";
import {photoUri} from "../utils/cutout";

describe("editable cutouts", () => {
  const item = {name:"Jeans",type:"Jeans",collection:[],image:"UklGR-cutout",originalImage:"/9j/source"};
  it("preserves an existing cutout across save, backup, import, re-edit and reset", () => {
    const initial = reducer(undefined,addItem(item));
    const backup = JSON.parse(JSON.stringify(initial));
    const imported = reducer(undefined,importItems(backup));
    expect(imported.items[0].originalImage).toBe(item.originalImage);
    const edited = reducer(imported,updateItem({...item,itemIndex:0,image:"UklGR-restored"}));
    expect(edited.items[0].image).toBe("UklGR-restored");
    expect(edited.items[0].originalImage).toBe(item.originalImage);
    const reset = reducer(edited,updateItem({...item,itemIndex:0,image:item.originalImage,originalImage:undefined}));
    expect(reset.items[0].originalImage).toBeUndefined();
    expect(reset.items[0].image).toBe(item.originalImage);
  });
  it("keeps legacy items editable and clears stale originals on photo replacement", () => {
    const legacy = reducer(undefined, addItem({...item,image:"/9j/old",originalImage:undefined}));
    const cut = reducer(legacy,updateItem({...item,itemIndex:0,originalImage:legacy.items[0].image}));
    expect(cut.items[0].originalImage).toBe("/9j/old");
    const replaced = reducer(cut,updateItem({...item,itemIndex:0,originalImage:"/9j/new"}));
    expect(replaced.items[0].originalImage).toBe("/9j/new");
  });
  it("provides explicit MIME types for transparent and legacy images",()=>{
    expect(photoUri("UklGRabc")).toBe("data:image/webp;base64,UklGRabc");
    expect(photoUri("iVBORabc")).toBe("data:image/png;base64,iVBORabc");
    expect(photoUri("/9j/abc")).toBe("data:image/jpeg;base64,/9j/abc");
  });
});
