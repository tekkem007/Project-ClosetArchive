package com.myclosetx.cutout;

import ai.onnxruntime.*;
import java.nio.FloatBuffer;
import java.util.Collections;

/** One worker owns this session. All coordinates refer to the resized source image. */
final class Segmenter implements AutoCloseable {
  static final int N = 320;
  private final OrtEnvironment env = OrtEnvironment.getEnvironment();
  private final OrtSession session;

  Segmenter(byte[] weights) throws OrtException {
    try (OrtSession.SessionOptions options = new OrtSession.SessionOptions()) {
      options.setIntraOpNumThreads(2);
      options.setInterOpNumThreads(1);
      session = env.createSession(weights, options);
    }
  }

  byte[] predict(int[] rgb, int w, int h) throws OrtException {
    if (rgb.length != N * N) throw new IllegalArgumentException("Expected a 320 px square");
    float[] input = new float[3 * N * N];
    int max = 1;
    for (int p : rgb)
      max = Math.max(max, Math.max((p >> 16) & 255, Math.max((p >> 8) & 255, p & 255)));
    for (int i = 0; i < rgb.length; i++) {
      int p = rgb[i];
      input[i] = (((p >> 16) & 255) / (float) max - .485f) / .229f;
      input[i + N * N] = (((p >> 8) & 255) / (float) max - .456f) / .224f;
      input[i + 2 * N * N] = ((p & 255) / (float) max - .406f) / .225f;
    }
    try (OnnxTensor x =
            OnnxTensor.createTensor(env, FloatBuffer.wrap(input), new long[] {1, 3, N, N});
        OrtSession.Result result =
            session.run(Collections.singletonMap(session.getInputNames().iterator().next(), x))) {
      float[] scores = new float[N * N];
      ((OnnxTensor) result.get(0)).getFloatBuffer().get(scores);
      return resize(scores, w, h);
    }
  }

  static byte[] resize(float[] scores, int w, int h) {
    byte[] mask = new byte[w * h];
    float min = 1, max = 0;
    for (float v : scores) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
    if (!(max - min > .12f)) return null;
    int kept = 0;
    for (int y = 0; y < h; y++) {
      float fy = Math.max(0, (y + .5f) * N / h - .5f);
      int y0 = (int) fy, y1 = Math.min(N - 1, y0 + 1);
      fy -= y0;
      for (int x = 0; x < w; x++) {
        float fx = Math.max(0, (x + .5f) * N / w - .5f);
        int x0 = (int) fx, x1 = Math.min(N - 1, x0 + 1);
        fx -= x0;
        float a = scores[y0 * N + x0] * (1 - fx) + scores[y0 * N + x1] * fx;
        float b = scores[y1 * N + x0] * (1 - fx) + scores[y1 * N + x1] * fx;
        float v = ((a * (1 - fy) + b * fy - min) / (max - min) - .12f) / .76f;
        v = Math.min(1, Math.max(0, v));
        mask[y * w + x] = (byte) Math.round(255 * v * v * (3 - 2 * v));
        if (v > .5f) kept++;
      }
    }
    return kept < w * h * .005 || kept > w * h * .995 ? null : mask;
  }

  public void close() throws OrtException {
    session.close();
  }
}
