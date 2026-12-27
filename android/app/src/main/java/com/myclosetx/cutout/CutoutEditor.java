package com.myclosetx.cutout;

import android.app.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;

final class CutoutEditor extends Dialog {
  interface Result {
    void done(boolean save);
  }

  private final int lang;
  private final CutoutMask mask;
  private final MaskView canvas;
  private TextView erase, restore, undo, redo, save, background, tip;
  private boolean accepted;
  private final int teal = 0xff105e54, ink = 0xff1b332f, white = 0xfffcfbf7;
  private final float density;

  private String t(String en, String ar, String es, String it) {
    return lang == 1 ? ar : lang == 2 ? es : lang == 3 ? it : en;
  }

  private int dp(int n) {
    return Math.round(n * density);
  }

  private LinearLayout row(LinearLayout root) {
    LinearLayout r = new LinearLayout(getContext());
    r.setOrientation(LinearLayout.HORIZONTAL);
    r.setGravity(Gravity.CENTER_VERTICAL);
    root.addView(r, -1, -2);
    return r;
  }

  private void style(TextView b, boolean active) {
    GradientDrawable shape = new GradientDrawable();
    shape.setCornerRadius(dp(12));
    shape.setColor(active ? teal : 0xffe9efeb);
    b.setBackground(shape);
    b.setTextColor(active ? Color.WHITE : ink);
    b.setSelected(active);
  }

  private TextView button(LinearLayout row, String title, View.OnClickListener click) {
    TextView b = new TextView(getContext());
    b.setText(title);
    b.setTextSize(14);
    b.setGravity(Gravity.CENTER);
    b.setMaxLines(2);
    b.setTypeface(Typeface.DEFAULT_BOLD);
    b.setPadding(dp(3), dp(5), dp(3), dp(5));
    b.setMinHeight(dp(46));
    b.setFocusable(true);
    b.setOnClickListener(click);
    style(b, false);
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1);
    lp.setMargins(dp(3), dp(3), dp(3), dp(3));
    row.addView(b, lp);
    return b;
  }

  private void enable(TextView b, boolean enabled) {
    b.setEnabled(enabled);
    b.setAlpha(enabled ? 1 : .38f);
  }

  private void update() {
    enable(undo, !mask.undo.isEmpty());
    enable(redo, !mask.redo.isEmpty());
    enable(save, mask.visible());
    style(erase, !canvas.restore);
    style(restore, canvas.restore);
    canvas.refresh();
    tip.setText(
        !mask.visible()
            ? t(
                "Restore part of the photo to apply.",
                "استعد جزءًا من الصورة للحفظ",
                "Restaura parte de la foto.",
                "Ripristina parte della foto.")
            : canvas.restore
                ? t("Paint over the faded photo to restore details.",
                    "مرّر الفرشاة على الصورة الباهتة لاستعادة التفاصيل.",
                    "Pinta sobre la foto tenue para restaurar detalles.",
                    "Dipingi sulla foto sbiadita per recuperare i dettagli.")
            : mask.automatic == null
                ? t(
                    "No clear outline found. Erase by hand.",
                    "امسح الخلفية يدويًا",
                    "Borra el fondo a mano.",
                    "Cancella lo sfondo a mano.")
                : t(
                    "Brush to edit · Pinch to zoom · Two fingers to move",
                    "عدّل بالفرشاة وقرّب أو حرّك بإصبعين",
                    "Pinta para editar · Usa dos dedos para ampliar y mover",
                    "Usa il pennello · Due dita per zoom e spostamento"));
  }

  CutoutEditor(Activity activity, CutoutMask mask, int language, Result result) {
    super(activity, android.R.style.Theme_Material_Light_NoActionBar);
    this.mask = mask;
    lang = language;
    density = activity.getResources().getDisplayMetrics().density;
    LinearLayout root = new LinearLayout(getContext());
    root.setOrientation(LinearLayout.VERTICAL);
    root.setBackgroundColor(white);
    root.setPadding(dp(9), dp(8), dp(9), dp(9));
    if (lang == 1) root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
    if (android.os.Build.VERSION.SDK_INT >= 35) {
      root.setOnApplyWindowInsetsListener(
          (v, insets) -> {
            Insets bars =
                insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            v.setPadding(
                dp(9) + bars.left, dp(8) + bars.top, dp(9) + bars.right, dp(9) + bars.bottom);
            return insets;
          });
    }
    LinearLayout top = row(root);
    button(top, t("Cancel", "إلغاء", "Cancelar", "Annulla"), v -> cancel());
    TextView title = new TextView(getContext());
    title.setTextSize(17);
    title.setText(t("Cutout", "قص الصورة", "Recorte", "Ritaglio"));
    title.setTypeface(Typeface.DEFAULT_BOLD);
    title.setTextColor(ink);
    title.setGravity(Gravity.CENTER);
    top.addView(title, new LinearLayout.LayoutParams(0, -2, 1.2f));
    save =
        button(
            top,
            t("Apply", "تطبيق", "Aplicar", "Applica"),
            v -> {
              accepted = true;
              dismiss();
            });
    style(save, true);
    canvas = new MaskView(activity, mask, this::update);
    LinearLayout.LayoutParams size = new LinearLayout.LayoutParams(-1, 0, 1);
    size.setMargins(0, dp(8), 0, 0);
    root.addView(canvas, size);
    tip = new TextView(getContext());
    tip.setTextSize(12);
    tip.setTextColor(0xff405a52);
    tip.setGravity(Gravity.CENTER);
    tip.setPadding(0, dp(8), 0, dp(6));
    root.addView(tip, -1, -2);
    LinearLayout actions = row(root);
    undo =
        button(
            actions,
            t("Undo", "تراجع", "Deshacer", "Annulla tratto"),
            v -> {
              mask.history(true);
              update();
            });
    redo =
        button(
            actions,
            t("Redo", "إعادة", "Rehacer", "Ripeti"),
            v -> {
              mask.history(false);
              update();
            });
    button(actions, t("Fit", "ملاءمة", "Ajustar", "Adatta"), v -> canvas.fit());
    background =
        button(
            actions,
            t("Backdrop", "الخلفية", "Fondo", "Sfondo"),
            v -> {
              canvas.backdrop = (canvas.backdrop + 1) % 3;
              canvas.invalidate();
            });
    LinearLayout brush = row(root);
    TextView label = new TextView(getContext());
    label.setTextColor(ink);
    label.setTextSize(14);
    label.setPadding(dp(6), 0, dp(8), 0);
    brush.addView(label);
    SeekBar slider = new SeekBar(getContext());
    slider.setMax(76);
    slider.setProgress(24);
    String brushName = t("Brush", "الفرشاة", "Pincel", "Pennello");
    slider.setContentDescription(brushName);
    label.setText(brushName + " 28");
    slider.setOnSeekBarChangeListener(
        new SeekBar.OnSeekBarChangeListener() {
          public void onProgressChanged(SeekBar s, int p, boolean user) {
            canvas.radius = (p + 4) * density / 2;
            label.setText(brushName + " " + (p + 4));
          }

          public void onStartTrackingTouch(SeekBar s) {}

          public void onStopTrackingTouch(SeekBar s) {}
        });
    slider.setProgressTintList(android.content.res.ColorStateList.valueOf(teal));
    slider.setThumbTintList(android.content.res.ColorStateList.valueOf(teal));
    brush.addView(slider, new LinearLayout.LayoutParams(0, dp(46), 1));
    LinearLayout tools = row(root);
    erase =
        button(
            tools,
            t("Erase", "مسح", "Borrar", "Cancella"),
            v -> {
              canvas.restore = false;
              update();
            });
    restore =
        button(
            tools,
            t("Restore", "استعادة", "Restaurar", "Ripristina"),
            v -> {
              canvas.restore = true;
              update();
            });
    LinearLayout resets = row(root);
    TextView auto =
        button(
            resets,
            t("Auto cutout", "قص تلقائي", "Recorte automático", "Ritaglio automatico"),
            v -> {
              mask.reset(true);
              update();
            });
    enable(auto, mask.automatic != null);
    button(
        resets,
        t("Original", "الأصل", "Original", "Originale"),
        v -> {
          mask.reset(false);
          update();
        });
    setContentView(root);
    setOnDismissListener(ignored -> result.done(accepted));
    update();
  }
}
