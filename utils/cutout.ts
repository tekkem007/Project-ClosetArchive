import { NativeModules, Platform } from "react-native";
import ReactNativeBlobUtil from "react-native-blob-util";
import ImageResizer from "@bam.tech/react-native-image-resizer";

export const hasCutout = Platform.OS === "android" && !!NativeModules.ClosetCutout;

export const photoUri = (photo: string) => {
  const type = photo.startsWith("UklGR") ? "webp" : photo.startsWith("iVBOR") ? "png" : "jpeg";
  return `data:image/${type};base64,${photo}`;
};

export async function pickSource(uri: string) {
  const thumbnail = await ImageResizer.createResizedImage(uri, 640, 640, "JPEG", 86, 0);
  try {
    return await ReactNativeBlobUtil.fs.readFile(thumbnail.uri, "base64");
  } finally {
    if (thumbnail.uri !== uri) {
      await ReactNativeBlobUtil.fs.unlink(thumbnail.path).catch(() => undefined);
    }
  }
}

export async function cutout(original: string, previous: string, interactive: boolean, language: number): Promise<string | null> {
  if (!hasCutout) return original;
  return NativeModules.ClosetCutout.process(original, previous, interactive, language);
}

export const cutoutText = {
  edit: ["Edit cutout", "تعديل القص", "Editar recorte", "Modifica ritaglio"],
  auto: ["Remove background", "إزالة الخلفية", "Quitar fondo", "Rimuovi sfondo"],
  busy: ["Preparing photo…", "جارٍ إعداد الصورة…", "Preparando foto…", "Preparazione foto…"],
  failure: ["Couldn’t edit this photo. The original is still available.", "تعذر تعديل الصورة. الأصل متاح.", "No se pudo editar. Se conserva el original.", "Modifica non riuscita. L’originale è disponibile."],
  fallback: ["Saved with original background", "حُفظت بالخلفية الأصلية", "Fondo original conservado", "Sfondo originale mantenuto"],
};
