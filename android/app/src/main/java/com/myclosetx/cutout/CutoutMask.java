package com.myclosetx.cutout;

import java.util.ArrayDeque;
import java.util.Arrays;

/** Non-destructive alpha editing. RGB always comes from the source, never a previous cutout. */
final class CutoutMask {
  final int w, h;
  final int[] source;
  final byte[] automatic;
  byte[] alpha;
  final ArrayDeque<byte[]> undo = new ArrayDeque<>(), redo = new ArrayDeque<>();
  private byte[] before;

  CutoutMask(int w, int h, int[] source, byte[] automatic, byte[] previous) {
    this.w = w;
    this.h = h;
    this.source = source;
    this.automatic = automatic;
    alpha = previous != null ? previous.clone() : automatic != null ? automatic.clone() : opaque();
  }

  private byte[] opaque() {
    byte[] a = new byte[w * h];
    Arrays.fill(a, (byte) 255);
    return a;
  }

  void begin() {
    if (before == null) before = alpha.clone();
  }

  void finish(boolean commit) {
    if (before == null) return;
    if (!commit) alpha = before;
    else if (!Arrays.equals(before, alpha)) {
      while (undo.size() >= 20) undo.removeFirst();
      undo.addLast(before);
      redo.clear();
    }
    before = null;
  }

  void reset(boolean auto) {
    begin();
    alpha = auto && automatic != null ? automatic.clone() : opaque();
    finish(true);
  }

  void history(boolean back) {
    ArrayDeque<byte[]> from = back ? undo : redo, to = back ? redo : undo;
    if (!from.isEmpty()) {
      to.addLast(alpha);
      alpha = from.removeLast();
    }
  }

  void line(float x0, float y0, float x1, float y1, float radius, boolean restore) {
    int n =
        Math.max(1, (int) Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(.5f, radius * .32f)));
    for (int k = 0; k <= n; k++) {
      float cx = x0 + (x1 - x0) * k / n, cy = y0 + (y1 - y0) * k / n;
      int left = Math.max(0, (int) (cx - radius - 1)),
          right = Math.min(w - 1, (int) (cx + radius + 1));
      int top = Math.max(0, (int) (cy - radius - 1)),
          bottom = Math.min(h - 1, (int) (cy + radius + 1));
      for (int y = top; y <= bottom; y++)
        for (int x = left; x <= right; x++) {
          float dx = x + .5f - cx, dy = y + .5f - cy;
          float coverage =
              Math.min(1, Math.max(0, radius + .5f - (float) Math.sqrt(dx * dx + dy * dy)));
          int value = Math.round(coverage * 255), i = y * w + x;
          alpha[i] =
              (byte)
                  (restore
                      ? Math.max(alpha[i] & 255, value)
                      : Math.min(alpha[i] & 255, 255 - value));
        }
    }
  }

  boolean visible() {
    for (byte a : alpha) if ((a & 255) > 12) return true;
    return false;
  }

  boolean original() {
    for (byte a : alpha) if (a != (byte) 255) return false;
    return true;
  }

  void render(int[] output) {
    for (int i = 0; i < source.length; i++)
      output[i] = (source[i] & 0xffffff) | ((alpha[i] & 255) << 24);
  }
}
