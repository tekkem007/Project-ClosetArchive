package com.myclosetx.cutout;

import android.app.Activity;
import android.graphics.*;
import android.os.*;
import android.util.Base64;
import com.facebook.react.bridge.*;
import java.io.*;
import java.util.concurrent.*;

public final class CutoutModule extends ReactContextBaseJavaModule {
  private final ExecutorService worker = Executors.newSingleThreadExecutor();
  private final Handler ui = new Handler(Looper.getMainLooper());
  private Segmenter segmenter;

  CutoutModule(ReactApplicationContext context) {
    super(context);
  }

  @Override
  public String getName() {
    return "ClosetCutout";
  }

  private static Bitmap decode(String data) throws IOException {
    if (data.length() > 12000000) throw new IOException("Photo is too large");
    byte[] bytes = Base64.decode(data, Base64.DEFAULT);
    BitmapFactory.Options opts = new BitmapFactory.Options();
    opts.inJustDecodeBounds = true;
    BitmapFactory.decodeByteArray(bytes, 0, bytes.length, opts);
    if (opts.outWidth <= 0 || opts.outHeight <= 0 || opts.outWidth > 1024 || opts.outHeight > 1024)
      throw new IOException("Select a new photo to resize it");
    opts.inJustDecodeBounds = false;
    opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
    Bitmap image = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, opts);
    if (image == null) throw new IOException("Cannot decode image");
    return image;
  }

  private byte[] predict(Bitmap image) throws Exception {
    if (segmenter == null) {
      try (InputStream in = getReactApplicationContext().getAssets().open("cutout/u2netp.onnx");
          ByteArrayOutputStream out = new ByteArrayOutputStream()) {
        byte[] buf = new byte[32768];
        for (int n; (n = in.read(buf)) != -1; ) out.write(buf, 0, n);
        segmenter = new Segmenter(out.toByteArray());
      }
    }
    int n = Segmenter.N;
    Bitmap small = Bitmap.createScaledBitmap(image, n, n, true);
    int[] input = new int[n * n];
    small.getPixels(input, 0, n, 0, 0, n, n);
    if (small != image) small.recycle();
    return segmenter.predict(input, image.getWidth(), image.getHeight());
  }

  private CutoutMask prepare(String original, String previous) throws IOException {
    Bitmap bitmap = decode(original);
    int w = bitmap.getWidth(), h = bitmap.getHeight();
    int[] rgb = new int[w * h];
    bitmap.getPixels(rgb, 0, w, 0, 0, w, h);
    byte[] auto = null, saved = null;
    try {
      auto = predict(bitmap);
    } catch (Exception | LinkageError e) {
      android.util.Log.w("ClosetCutout", "Manual edit available", e);
    }
    bitmap.recycle();
    if (!previous.isEmpty()) {
      Bitmap old = decode(previous);
      if (old.getWidth() == w && old.getHeight() == h) {
        int[] pixels = new int[w * h];
        old.getPixels(pixels, 0, w, 0, 0, w, h);
        saved = new byte[w * h];
        for (int i = 0; i < pixels.length; i++) saved[i] = (byte) (pixels[i] >>> 24);
      }
      old.recycle();
    }
    return new CutoutMask(w, h, rgb, auto, saved);
  }

  private static String encode(CutoutMask mask, String original) throws IOException {
    if (mask.original() || !mask.visible()) return original;
    int[] pixels = new int[mask.w * mask.h];
    mask.render(pixels);
    Bitmap photo = Bitmap.createBitmap(pixels, mask.w, mask.h, Bitmap.Config.ARGB_8888);
    try (ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
      if (!photo.compress(Bitmap.CompressFormat.WEBP, 88, bytes))
        throw new IOException("Encoding failed");
      return Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP);
    } finally {
      photo.recycle();
    }
  }

  @ReactMethod
  public void process(
      String original, String previous, boolean interactive, double language, Promise promise) {
    worker.execute(
        () -> {
          try {
            CutoutMask mask = prepare(original, previous);
            if (!interactive) {
              promise.resolve(encode(mask, original));
              return;
            }
            ui.post(
                () -> {
                  Activity a = getReactApplicationContext().getCurrentActivity();
                  if (a == null || a.isFinishing() || a.isDestroyed()) {
                    promise.resolve(null);
                    return;
                  }
                  try {
                    new CutoutEditor(
                            a,
                            mask,
                            (int) language,
                            accepted -> {
                              if (!accepted) {
                                promise.resolve(null);
                                return;
                              }
                              worker.execute(
                                  () -> {
                                    try {
                                      promise.resolve(encode(mask, original));
                                    } catch (Exception e) {
                                      promise.reject("CUTOUT_SAVE", e);
                                    }
                                  });
                            })
                        .show();
                  } catch (RuntimeException e) {
                    promise.reject("CUTOUT_EDITOR", e);
                  }
                });
          } catch (Exception | LinkageError e) {
            promise.reject("CUTOUT_OPEN", e);
          }
        });
  }

  @Override
  public void invalidate() {
    worker.execute(
        () -> {
          try {
            if (segmenter != null) segmenter.close();
          } catch (Exception ignored) {
          }
        });
    worker.shutdown();
    super.invalidate();
  }
}
