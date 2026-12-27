package com.myclosetx.cutout;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.util.Arrays;
import javax.imageio.ImageIO;

public class Check {
  public static void main(String[] args) throws Exception {
    int[] source = new int[10000];
    Arrays.fill(source, 0xff1177aa);
    byte[] predicted = new byte[10000];
    Arrays.fill(predicted, (byte) 255);
    CutoutMask m = new CutoutMask(100, 100, source, predicted, null);
    m.begin();
    m.line(-2, 50, 110, 50, 4, false);
    m.finish(true);
    for (int i = 0; i < 100; i++) assert m.alpha[5000 + i] == 0;
    assert m.alpha[3000] == -1;
    m.begin();
    m.line(50, 50, 50, 50, 4, true);
    m.finish(true);
    assert m.alpha[5050] == -1 && m.alpha[5020] == 0;
    m.history(true);
    assert m.alpha[5050] == 0;
    m.history(false);
    assert m.alpha[5050] == -1;
    CutoutMask reopened = new CutoutMask(100, 100, source, predicted, m.alpha);
    assert Arrays.equals(m.alpha, reopened.alpha);
    reopened.reset(false);
    assert reopened.original();
    reopened.history(true);
    assert Arrays.equals(m.alpha, reopened.alpha);
    m.begin();
    m.line(0, 0, 40, 40, 10, false);
    m.finish(false);
    assert m.alpha[0] == -1;
    m.reset(true);
    assert m.original();
    assert Segmenter.resize(new float[320 * 320], 100, 100) == null;
    System.out.println(
        "Brush interpolation, restore, undo, redo, cancellation, reopen, reset and flat-mask"
            + " fallback passed.");
    try (Segmenter model = new Segmenter(Files.readAllBytes(Paths.get(args[0])))) {
      for (int i = 1; i < args.length; i++) {
        BufferedImage image = ImageIO.read(new File(args[i]));
        int w = image.getWidth(), h = image.getHeight();
        BufferedImage small = new BufferedImage(320, 320, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = small.createGraphics();
        g.setRenderingHint(
            RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g.drawImage(image, 0, 0, 320, 320, null);
        g.dispose();
        byte[] result = model.predict(small.getRGB(0, 0, 320, 320, null, 0, 320), w, h);
        assert result != null && result.length == w * h;
        int n = 0;
        for (byte v : result) if ((v & 255) > 127) n++;
        int[] pixels = image.getRGB(0, 0, w, h, null, 0, w);
        new CutoutMask(w, h, pixels, result, null).render(pixels);
        BufferedImage out = new BufferedImage(w, h, BufferedImage.TYPE_INT_ARGB);
        out.setRGB(0, 0, w, h, pixels, 0, w);
        ImageIO.write(out, "png", new File("test-result-" + i + ".png"));
        System.out.println(args[i] + " foreground: " + (100 * n / pixels.length) + "%");
      }
    }
  }
}
