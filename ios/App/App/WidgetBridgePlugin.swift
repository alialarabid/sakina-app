import Capacitor
import WidgetKit

// Lets the web app hand data (prayer times, tasbih count) to the home screen widgets
// through the shared App Group.
@objc(WidgetBridgePlugin)
public class WidgetBridgePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WidgetBridgePlugin"
    public let jsName = "WidgetBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
    ]
    private let store = UserDefaults(suiteName: "group.com.alialarabid.sakina")

    @objc func set(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), let value = call.getString("value") else {
            return call.reject("key and value are required")
        }
        store?.set(value, forKey: key)
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    @objc func get(_ call: CAPPluginCall) {
        call.resolve(["value": store?.string(forKey: call.getString("key") ?? "") ?? ""])
    }
}
