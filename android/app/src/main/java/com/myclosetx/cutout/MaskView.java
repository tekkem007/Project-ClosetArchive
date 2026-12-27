package com.myclosetx.cutout;

import android.content.Context;
import android.graphics.*;
import android.view.*;

final class MaskView extends View {
  final CutoutMask mask;
  final Bitmap photo, guide;
  final int[] buffer;
  private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
  private final Paint checker = new Paint();
  private final float density;
  private final Runnable changed;
  float radius;
  boolean restore = false;
  int backdrop = 0;
  private float zoom = 1, panX, panY, lastX, lastY, oldDistance, focusX, focusY;
  private boolean painting, multi;

  MaskView(Context context, CutoutMask mask, Runnable changed) {
    super(context);
    this.mask = mask;
    this.changed = changed;
    density = getResources().getDisplayMetrics().density;
    radius = 14 * density;
    photo = Bitmap.createBitmap(mask.w, mask.h, Bitmap.Config.ARGB_8888);
    guide = Bitmap.createBitmap(mask.source, mask.w, mask.h, Bitmap.Config.ARGB_8888);
    buffer = new int[mask.w * mask.h];
    int cell = Math.max(4, Math.round(10 * density));
    Bitmap texture = Bitmap.createBitmap(2 * cell, 2 * cell, Bitmap.Config.ARGB_8888);
    Canvas tile = new Canvas(texture);
    tile.drawColor(0xfff7f7f5);
    paint.setColor(0xffdce1e0);
    tile.drawRect(0, 0, cell, cell, paint);
    tile.drawRect(cell, cell, 2 * cell, 2 * cell, paint);
    checker.setShader(new BitmapShader(texture, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT));
    refresh();
  }

  void refresh() {
    mask.render(buffer);
    photo.setPixels(buffer, 0, mask.w, 0, 0, mask.w, mask.h);
    invalidate();
  }

  void fit() {
    zoom = 1;
    panX = panY = 0;
    invalidate();
  }

  private float scale() {
    return zoom * Math.min((float) getWidth() / mask.w, (float) getHeight() / mask.h);
  }

  private float left() {
    return (getWidth() - mask.w * scale()) / 2 + panX;
  }

  private float top() {
    return (getHeight() - mask.h * scale()) / 2 + panY;
  }

  private static float clamp(float x, float limit) {
    return Math.min(limit, Math.max(-limit, x));
  }

  protected void onDraw(Canvas c) {
    super.onDraw(c);
    c.drawColor(0xffe5e9e6);
    RectF dest = new RectF(left(), top(), left() + mask.w * scale(), top() + mask.h * scale());
    paint.setStyle(Paint.Style.FILL);
    if (backdrop == 0) c.drawRect(dest, checker);
    else {
      paint.setColor(backdrop == 1 ? 0xff202624 : 0xffffffff);
      c.drawRect(dest, paint);
    }
    // A faint guide shows missing clothing while restoring. It never enters the saved bitmap.
    if (restore) {
      paint.setAlpha(66);
      c.drawBitmap(guide, null, dest, paint);
    }
    paint.setAlpha(255);
    c.drawBitmap(photo, null, dest, paint);
    if (painting) {
      paint.setStyle(Paint.Style.STROKE);
      paint.setStrokeWidth(3 * density);
      paint.setColor(0x99000000);
      c.drawCircle(lastX, lastY, radius, paint);
      paint.setColor(Color.WHITE);
      paint.setStrokeWidth(1.5f * density);
      c.drawCircle(lastX, lastY, radius, paint);
    }
  }

  private void drawTo(float x, float y) {
    float s = scale(), l = left(), t = top();
    mask.line(
        (lastX - l) / s,
        (lastY - t) / s,
        (x - l) / s,
        (y - t) / s,
        Math.max(.65f, radius / s),
        restore);
    lastX = x;
    lastY = y;
  }

  @Override
  public boolean onTouchEvent(MotionEvent e) {
    int action = e.getActionMasked();
    if (action == MotionEvent.ACTION_DOWN) {
      multi = false;
      painting = true;
      lastX = e.getX();
      lastY = e.getY();
      mask.begin();
      drawTo(lastX, lastY);
      refresh();
      return true;
    }
    if (action == MotionEvent.ACTION_POINTER_DOWN) {
      // Cancel any dot made by the first finger of a pinch.
      if (painting) {
        mask.finish(false);
        painting = false;
        refresh();
      }
      multi = true;
      oldDistance = 0;
    }
    if (multi && e.getPointerCount() >= 2) {
      float x = (e.getX(0) + e.getX(1)) / 2, y = (e.getY(0) + e.getY(1)) / 2;
      float dist = (float) Math.hypot(e.getX(0) - e.getX(1), e.getY(0) - e.getY(1));
      if (oldDistance > 2 && action == MotionEvent.ACTION_MOVE) {
        float next = Math.max(1, Math.min(8, zoom * dist / oldDistance));
        float factor = next / zoom;
        zoom = next;
        panX = x - getWidth() / 2f - (focusX - getWidth() / 2f - panX) * factor;
        panY = y - getHeight() / 2f - (focusY - getHeight() / 2f - panY) * factor;
        panX = clamp(panX, Math.max(0, (mask.w * scale() - getWidth()) / 2));
        panY = clamp(panY, Math.max(0, (mask.h * scale() - getHeight()) / 2));
        invalidate();
      }
      oldDistance = action == MotionEvent.ACTION_POINTER_UP ? 0 : dist;
      focusX = x;
      focusY = y;
    } else if (painting) {
      if (action == MotionEvent.ACTION_MOVE || action == MotionEvent.ACTION_UP) {
        for (int i = 0; i < e.getHistorySize(); i++)
          drawTo(e.getHistoricalX(i), e.getHistoricalY(i));
        drawTo(e.getX(), e.getY());
      }
      if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
        mask.finish(action == MotionEvent.ACTION_UP);
        painting = false;
        changed.run();
      }
      refresh();
    }
    return true;
  }
}
