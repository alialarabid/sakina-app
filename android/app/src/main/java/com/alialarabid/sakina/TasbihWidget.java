package com.alialarabid.sakina;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

// Tap to count. Counts the phrase chosen in the app; shows the app's own phrase text.
public class TasbihWidget extends AppWidgetProvider {
    static final String COUNT = "com.alialarabid.sakina.TASBIH_COUNT";
    static final int CYCLE = 33;

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        new TasbihWidget().onUpdate(c, m, m.getAppWidgetIds(new ComponentName(c, TasbihWidget.class)));
    }

    static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (COUNT.equals(i.getAction())) { count(c); updateAll(c); }
        else super.onReceive(c, i);
    }

    // Broadcasts run one at a time on the main thread, so quick taps never overwrite each other.
    static void count(Context c) {
        JSONObject d = WidgetBridgePlugin.read(c, "tasbih");
        if (d == null) return;
        try {
            if (!today().equals(d.optString("day"))) { d.put("day", today()); d.put("counts", new JSONObject()); }  // a new day starts at 0
            JSONObject counts = d.optJSONObject("counts");
            if (counts == null) { counts = new JSONObject(); d.put("counts", counts); }
            String p = d.optString("phrase");
            counts.put(p, counts.optInt(p) + 1);
            d.put("t", System.currentTimeMillis());
            WidgetBridgePlugin.prefs(c).edit().putString("tasbih", d.toString()).commit();
        } catch (JSONException ignored) { }
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        JSONObject d = WidgetBridgePlugin.read(c, "tasbih");
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_tasbih);
            if (d == null) {
                v.setTextViewText(R.id.phrase, c.getString(R.string.widget_tasbih_empty));
                v.setTextViewText(R.id.count, "");
                v.setProgressBar(R.id.ring, CYCLE, 0, false);
                v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, 0,
                    new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
            } else {
                JSONObject counts = d.optJSONObject("counts");
                int n = today().equals(d.optString("day")) && counts != null ? counts.optInt(d.optString("phrase")) : 0;
                v.setTextViewText(R.id.phrase, d.optString("ar"));
                v.setTextViewText(R.id.count, NumberFormat.getInstance(WidgetBridgePlugin.locale(d.optString("lang"))).format(n));
                v.setProgressBar(R.id.ring, CYCLE, n > 0 && n % CYCLE == 0 ? CYCLE : n % CYCLE, false);
                v.setOnClickPendingIntent(R.id.root, PendingIntent.getBroadcast(c, 2,
                    new Intent(c, TasbihWidget.class).setAction(COUNT), PendingIntent.FLAG_IMMUTABLE));
            }
            m.updateAppWidget(id, v);
        }
    }
}
