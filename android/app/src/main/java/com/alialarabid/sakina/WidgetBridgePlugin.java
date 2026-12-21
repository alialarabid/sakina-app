package com.alialarabid.sakina;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

// Lets the web app hand data (prayer times, tasbih count) to the home screen widgets.
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("sakina_widgets", Context.MODE_PRIVATE);
    }

    static JSONObject read(Context c, String key) {
        String s = prefs(c).getString(key, null);
        try { return s == null ? null : new JSONObject(s); } catch (JSONException e) { return null; }
    }

    // Arabic-Indic digits in Arabic, as the app shows them.
    static Locale locale(String lang) {
        return "ar".equals(lang) ? Locale.forLanguageTag("ar-u-nu-arab") : Locale.ENGLISH;
    }

    @PluginMethod
    public void set(PluginCall call) {
        String key = call.getString("key"), value = call.getString("value");
        if (key == null || value == null) { call.reject("key and value are required"); return; }
        prefs(getContext()).edit().putString(key, value).commit();
        PrayerWidget.updateAll(getContext());
        TasbihWidget.updateAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject r = new JSObject();
        r.put("value", prefs(getContext()).getString(call.getString("key", ""), ""));
        call.resolve(r);
    }
}
