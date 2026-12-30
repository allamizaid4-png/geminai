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
    private static final long CYCLE_MS = 3200L;

    private final Paint logoPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint dotPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final ValueAnimator animator;
    private float globalProgress = 0f;

    public BootSplashView(Context context) {
        super(context);
        setBackgroundColor(Color.BLACK);

        logoPaint.setColor(Color.parseColor("#0078D4"));
        logoPaint.setStyle(Paint.Style.FILL);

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

        float w = getWidth();
        float h = getHeight();
        float cx = w / 2f;
        float cy = h / 2f;
        float d = getResources().getDisplayMetrics().density;

        // 1. شعار Windows 11 أكبر ومرفوع قليلاً عن منتصف الشاشة
        float paneSize = 64f * d;
        float gap = 5f * d;
        float left = cx - paneSize - gap / 2f;
        float top = cy - paneSize - gap / 2f - 72f * d;

        canvas.drawRect(left, top, left + paneSize, top + paneSize, logoPaint);
        canvas.drawRect(left + paneSize + gap, top, left + paneSize * 2 + gap, top + paneSize, logoPaint);
        canvas.drawRect(left, top + paneSize + gap, left + paneSize, top + paneSize * 2 + gap, logoPaint);
        canvas.drawRect(left + paneSize + gap, top + paneSize + gap, left + paneSize * 2 + gap, top + paneSize * 2 + gap, logoPaint);

        // 2. الـ 5 نقاط البيضاء الدائرية تحت الشعار
        float ringY = h * 0.78f;
        float ringRadius = 17f * d;
        float dotRadius = 2.6f * d;

        for (int i = 0; i < DOT_COUNT; i++) {
            float delay = i * 0.065f;
            float t = globalProgress - delay;
            if (t < 0f) t += 1f;

            float alpha = 1f;
            if (t > 0.76f) {
                alpha = Math.max(0f, 1f - (t - 0.76f) / 0.12f);
            } else if (t < 0.06f) {
                alpha = t / 0.06f;
            }
            if (alpha <= 0.01f) continue;

            float eased = windowsEase(Math.min(1f, t / 0.80f));
            double angleRad = Math.toRadians(eased * 720.0 + 90.0);

            float dx = cx + (float) Math.cos(angleRad) * ringRadius;
            float dy = ringY + (float) Math.sin(angleRad) * ringRadius;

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
