package com.alialarabid.sakina;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.text.SpannableString;
import android.text.style.StyleSpan;
import android.view.View;
import android.widget.RemoteViews;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

// Next prayer + today's times. All times come from the app (src/lib/widgets.js).
public class PrayerWidget extends AppWidgetProvider {
    static final String TICK = "com.alialarabid.sakina.PRAYER_TICK";
    static final int[] NAMES = {R.id.n0, R.id.n1, R.id.n2, R.id.n3, R.id.n4, R.id.n5};
    static final int[] TIMES = {R.id.t0, R.id.t1, R.id.t2, R.id.t3, R.id.t4, R.id.t5};

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        new PrayerWidget().onUpdate(c, m, m.getAppWidgetIds(new ComponentName(c, PrayerWidget.class)));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (TICK.equals(i.getAction())) updateAll(c);
        else super.onReceive(c, i);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        long[] next = null;
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_prayer);
            next = render(c, v, m.getAppWidgetOptions(id));
            m.updateAppWidget(id, v);
        }
        if (next != null && ids.length > 0) schedule(c, next[1]);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        onUpdate(c, m, new int[] {id});
    }

    // Today's row and the next prayer as {row, epoch ms, index}, or null.
    static long[] findNext(JSONArray days, long now) {
        SimpleDateFormat day = new SimpleDateFormat("yyyyMMdd", Locale.US);
        String today = day.format(new Date(now));
        for (int r = 0; r < days.length(); r++) {
            JSONArray row = days.optJSONArray(r);
            if (row == null || row.length() < 6 || !today.equals(day.format(new Date(row.optLong(0))))) continue;
            for (int k = 0; k < 6; k++) if (row.optLong(k) > now) return new long[] {r, row.optLong(k), k};
            JSONArray tomorrow = days.optJSONArray(r + 1);
            return tomorrow == null ? null : new long[] {r, tomorrow.optLong(0), 0};
        }
        return null;
    }

    static long[] render(Context c, RemoteViews v, Bundle opts) {
        v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, 0,
            new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
        JSONObject d = WidgetBridgePlugin.read(c, "prayer");
        long now = System.currentTimeMillis();
        JSONArray days = d == null ? null : d.optJSONArray("days");
        long[] next = days == null ? null : findNext(days, now);
        boolean ok = next != null;
        v.setViewVisibility(R.id.hero, ok ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.empty, ok ? View.GONE : View.VISIBLE);
        if (!ok) {
            v.setViewVisibility(R.id.list, View.GONE);
            String empty = d == null ? "" : d.optString("empty");
            v.setTextViewText(R.id.empty, empty.isEmpty() ? c.getString(R.string.widget_open_app) : empty);
            return null;
        }
        String lang = d.optString("lang", "en");
        // Follow the app's language, not the phone's: Arabic mirrors the widget.
        v.setInt(R.id.root, "setLayoutDirection", "ar".equals(lang) ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        DateFormat fmt = DateFormat.getTimeInstance(DateFormat.SHORT, WidgetBridgePlugin.locale(lang));
        JSONArray names = d.optJSONArray("names");
        int k = (int) next[2];
        v.setTextViewText(R.id.next_label, d.optString("next"));
        v.setTextViewText(R.id.name, names.optString(k));
        v.setTextViewText(R.id.time, fmt.format(new Date(next[1])));
        v.setChronometer(R.id.countdown, SystemClock.elapsedRealtime() + (next[1] - now),
            d.optString("in", "{t}").replace("{t}", "%s"), true);
        v.setChronometerCountDown(R.id.countdown, true);

        // The full list only when the widget is wide enough (4x2).
        boolean wide = opts != null && opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) >= 220;
        v.setViewVisibility(R.id.list, wide ? View.VISIBLE : View.GONE);
        JSONArray row = days.optJSONArray((int) next[0]);
        boolean nextIsToday = row.optLong(k) == next[1];
        for (int i = 0; i < 6; i++) {
            v.setTextViewText(NAMES[i], bold(names.optString(i), nextIsToday && i == k));
            v.setTextViewText(TIMES[i], bold(fmt.format(new Date(row.optLong(i))), nextIsToday && i == k));
        }
        return next;
    }

    // ponytail: the next prayer is bold, not green like on iPhone; a colour set in code would not follow dark mode before Android 12.
    static CharSequence bold(String s, boolean on) {
        if (!on) return s;
        SpannableString b = new SpannableString(s);
        b.setSpan(new StyleSpan(Typeface.BOLD), 0, s.length(), 0);
        return b;
    }

    // Redraw right after the next prayer so "next" moves on by itself.
    static void schedule(Context c, long at) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, PrayerWidget.class).setAction(TICK),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC, at + 1000, pi);
        else am.setAndAllowWhileIdle(AlarmManager.RTC, at + 1000, pi);
    }
}
