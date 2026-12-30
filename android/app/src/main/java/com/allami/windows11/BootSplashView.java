package com.allami.windows11;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.LinearInterpolator;

public class BootSplashView extends View {

    private static final int DOT_COUNT = 5;
    // زمن الدورة الواحدة (3800ms = هادئ وناعم مثل ويندوز؛ لو تريد أبطأ زوّد الرقم مثلاً 4500L)
    private static final long CYCLE_MS = 3800L;

    private final Paint dotPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final ValueAnimator animator;
    private float globalProgress = 0f;

    public BootSplashView(Context context) {
        super(context);
        setBackgroundColor(Color.BLACK);

        dotPaint.setColor(Color.WHITE);
        dotPaint.setStyle(Paint.Style.FILL);

        animator = ValueAnimator.ofFloat(0f, 1f);
        animator.setDuration(CYCLE_MS);
        animator.setRepeatCount(ValueAnimator.INFINITE);
        animator.setInterpolator(new LinearInterpolator());
        animator.addUpdateListener(a -> {
            globalProgress = (float) a.getAnimatedValue();
            invalidate();
        });
        animator.start();
    }

    // منحنى حركة ويندوز: تبطئ وتتجمع بهدوء فوق، وتنزلق بنعومة جوه
    private float windowsEase(float t) {
        if (t < 0.5f) {
            return (float) (4f * Math.pow(t, 3));
        } else {
            return (float) (1f - Math.pow(-2f * t + 2f, 3) / 2f);
        }
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        float cx = getWidth() / 2f;
        float cy = getHeight() / 2f; // بالوسط تماماً
        float d = getResources().getDisplayMetrics().density;

        float ringRadius = 18f * d;
        float dotRadius = 2.6f * d;

        for (int i = 0; i < DOT_COUNT; i++) {
            float delay = i * 0.055f;
            float t = globalProgress - delay;
            if (t < 0f) t += 1f;

            float alpha = 1f;
            if (t > 0.78f) {
                alpha = Math.max(0f, 1f - (t - 0.78f) / 0.10f);
            } else if (t < 0.06f) {
                alpha = t / 0.06f;
            }
            if (alpha <= 0.01f) continue;

            float eased = windowsEase(Math.min(1f, t / 0.82f));
            double angleRad = Math.toRadians(eased * 720.0 + 90.0);

            float dx = cx + (float) Math.cos(angleRad) * ringRadius;
            float dy = cy + (float) Math.sin(angleRad) * ringRadius;

            dotPaint.setAlpha((int) (alpha * 255));
            canvas.drawCircle(dx, dy, dotRadius, dotPaint);
        }
    }

    public void fadeOutAndRemove(ViewGroup parent, long delayMs) {
        postDelayed(() -> animate()
                .alpha(0f)
                .setDuration(400)
                .withEndAction(() -> {
                    animator.cancel();
                    parent.removeView(this);
                })
                .start(), delayMs);
    }

    @Override
    protected void onDetachedFromWindow() {
        animator.cancel();
        super.onDetachedFromWindow();
    }
}