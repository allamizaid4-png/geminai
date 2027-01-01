package com.allami.windows11;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.LinearInterpolator;

public class BootSplashView extends View {

    private static final long CYCLE_MS = 3800L;
    private static final int DOT_COUNT = 5;
    private static final int LOGO_COLOR = Color.parseColor("#1D84E8");

    private final Paint logoPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint dotPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private ValueAnimator animator;
    private float progress = 0f;

    public BootSplashView(Context context) {
        super(context);
        logoPaint.setColor(LOGO_COLOR);
        logoPaint.setStyle(Paint.Style.FILL);

        dotPaint.setColor(Color.WHITE);
        dotPaint.setStyle(Paint.Style.FILL);

        setClickable(true);
        setFocusable(true);
        startAnimation();
    }

    private void startAnimation() {
        if (animator != null) {
            animator.cancel();
        }
        animator = ValueAnimator.ofFloat(0f, 1f);
        animator.setDuration(CYCLE_MS);
        animator.setRepeatCount(ValueAnimator.INFINITE);
        animator.setInterpolator(new LinearInterpolator());
        animator.addUpdateListener(a -> {
            progress = (float) a.getAnimatedValue();
            invalidate();
        });
        animator.start();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        int w = getWidth();
        int h = getHeight();
        if (w <= 0 || h <= 0) return;

        // خلفية سودة صافية
        canvas.drawColor(Color.BLACK);

        float cx = w * 0.5f;
        float minDim = Math.min(w, h);
        float density = getResources().getDisplayMetrics().density;

        // 1) شعار ويندوز 11 الأزرق (4 مربعات متساوية)
        float logoSize = Math.max(96f * density, Math.min(156f * density, minDim * 0.19f));
        float gap = Math.max(2f * density, logoSize * 0.048f);
        float pane = (logoSize - gap) / 2f;
        float logoLeft = cx - logoSize / 2f;
        float logoTop = h * 0.42f - logoSize / 2f;

        // المربع العلوي الأيسر
        canvas.drawRect(logoLeft, logoTop, logoLeft + pane, logoTop + pane, logoPaint);
        // المربع العلوي الأيمن
        canvas.drawRect(logoLeft + pane + gap, logoTop, logoLeft + logoSize, logoTop + pane, logoPaint);
        // المربع السفلي الأيسر
        canvas.drawRect(logoLeft, logoTop + pane + gap, logoLeft + pane, logoTop + logoSize, logoPaint);
        // المربع السفلي الأيمن
        canvas.drawRect(logoLeft + pane + gap, logoTop + pane + gap, logoLeft + logoSize, logoTop + logoSize, logoPaint);

        // 2) النقاط الخمسة البيضة الدوارة تحت الشعار
        float spinnerCy = h * 0.65f;
        float ringRadius = Math.max(14f * density, Math.min(20f * density, minDim * 0.025f));
        float dotRadius = Math.max(2.1f * density, ringRadius * 0.135f);

        for (int i = 0; i < DOT_COUNT; i++) {
            float offset = i * 0.055f;
            float t = (progress - offset + 1f) % 1f;

            // حركة بطيئة وسلسة نفس ويندوز 11 (تسرع بالأسفل وتبطئ بالأعلى)
            float angleDeg = computeWindowsAngle(t);
            double rad = Math.toRadians(angleDeg);

            float dx = cx + (float) Math.sin(rad) * ringRadius;
            float dy = spinnerCy + (float) Math.cos(rad) * ringRadius;

            float alpha = 1f;
            if (t < 0.08f) {
                alpha = t / 0.08f;
            } else if (t > 0.72f && t <= 0.80f) {
                alpha = 1f - (t - 0.72f) / 0.08f;
            } else if (t > 0.80f) {
                alpha = 0f;
            }

            if (alpha > 0.01f) {
                dotPaint.setAlpha(Math.round(alpha * 255f));
                canvas.drawCircle(dx, dy, dotRadius, dotPaint);
            }
        }
    }

    private float computeWindowsAngle(float t) {
        if (t <= 0.80f) {
            float u = t / 0.80f;
            // تسريع خفيف -> ثبات -> تباطؤ بالزاوية العلوية (720 درجة دورتين)
            float eased = easeInOutWindows(u);
            return eased * 720f;
        }
        return 720f;
    }

    private float easeInOutWindows(float x) {
        if (x < 0.5f) {
            return 2f * x * x;
        }
        float inv = -2f * x + 2f;
        return 1f - (inv * inv) / 2f;
    }

    public void fadeOutAndRemove(final ViewGroup parent) {
        fadeOutAndRemove(parent, 10000L);
    }

    public void fadeOutAndRemove(final ViewGroup parent, long delayMs) {
        postDelayed(() -> animate()
                .alpha(0f)
                .setDuration(400L)
                .setListener(new AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(Animator animation) {
                        stopAnimation();
                        if (parent != null) {
                            parent.removeView(BootSplashView.this);
                        }
                    }
                })
                .start(), delayMs);
    }

    public void stopAnimation() {
        if (animator != null) {
            animator.cancel();
            animator = null;
        }
    }

    @Override
    protected void onDetachedFromWindow() {
        stopAnimation();
        super.onDetachedFromWindow();
    }
}
