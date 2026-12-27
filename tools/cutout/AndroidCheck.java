package com.myclosetx.cutout;

import android.graphics.*;
import java.io.*;

public class AndroidCheck {
  public static void main(String[] args) throws Exception {
    System.out.println("Running target Android CPU and bitmap check");
    byte[] weights = new byte[(int) new File(args[0]).length()];
    try (DataInputStream file = new DataInputStream(new FileInputStream(args[0]))) {
      file.readFully(weights);
    }
    Bitmap source = BitmapFactory.decodeFile(args[1]);
    System.out.println("Decoded image: " + source.getWidth() + " x " + source.getHeight());
    Bitmap scaled = Bitmap.createScaledBitmap(source, 320, 320, true);
    int[] pixels = new int[320 * 320];
    scaled.getPixels(pixels, 0, 320, 0, 0, 320, 320);
    try (Segmenter net = new Segmenter(weights)) {
      System.out.println("Loaded model");
      byte[] mask = net.predict(pixels, 320, 320);
      if (mask == null) throw new AssertionError("empty result");
      CutoutMask edit = new CutoutMask(320, 320, pixels, mask, null);
      edit.begin();
      edit.line(0, 0, 0, 0, 16, true);
      edit.line(165, 160, 165, 160, 10, false);
      edit.finish(true);
      edit.render(pixels);
      Bitmap result = Bitmap.createBitmap(pixels, 320, 320, Bitmap.Config.ARGB_8888);
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      if (!result.compress(Bitmap.CompressFormat.WEBP, 88, out)) throw new AssertionError("encode");
      byte[] content = out.toByteArray();
      Bitmap decoded = BitmapFactory.decodeByteArray(content, 0, content.length);
      if ((decoded.getPixel(0, 0) >>> 24) != 255 || (decoded.getPixel(165, 160) >>> 24) != 0)
        throw new AssertionError("Alpha did not survive");
      System.out.println(
          "PASS native model, mask edit and Android WebP round trip: " + content.length);
    }
  }
}
