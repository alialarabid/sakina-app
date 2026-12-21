import WidgetKit
import SwiftUI
import AppIntents

// Data comes from the app (src/lib/widgets.js) through the shared App Group.
// The widgets hold no prayer maths and no dhikr text of their own.
private let store = UserDefaults(suiteName: "group.com.alialarabid.sakina")

private func read<T: Decodable>(_ key: String) -> T? {
    guard let s = store?.string(forKey: key), let d = s.data(using: .utf8) else { return nil }
    return try? JSONDecoder().decode(T.self, from: d)
}

private func dynamic(_ light: UInt32, _ dark: UInt32) -> Color {
    func c(_ v: UInt32) -> UIColor {
        UIColor(red: CGFloat(v >> 16 & 0xFF) / 255, green: CGFloat(v >> 8 & 0xFF) / 255, blue: CGFloat(v & 0xFF) / 255, alpha: 1)
    }
    return Color(UIColor { $0.userInterfaceStyle == .dark ? c(dark) : c(light) })
}
private let accent = dynamic(0x0E6B54, 0x5CBA9B)
private let surface = dynamic(0xFDFAF3, 0x161C23)
private let ink = dynamic(0x2A241C, 0xEFE7D7)

// ar_SA gives Arabic digits (٧:٠١), as the app shows them.
private func locale(_ lang: String) -> Locale { Locale(identifier: lang == "ar" ? "ar_SA" : "en") }

private extension View {
    func sakina(_ lang: String) -> some View {
        self.environment(\.locale, locale(lang))
            .environment(\.layoutDirection, lang == "ar" ? .rightToLeft : .leftToRight)
            .foregroundStyle(ink)
            .containerBackground(for: .widget) { surface }
    }
}

// MARK: - Prayer times

struct PrayerData: Codable {
    var lang: String
    var names: [String]   // fajr, sunrise, dhuhr, asr, maghrib, isha
    var next: String      // "Next prayer"
    var `in`: String      // "in {t}"
    var empty: String
    var days: [[Double]]  // epoch ms, one row per day
}

struct Slot { let index: Int; let date: Date }

struct PrayerEntry: TimelineEntry {
    let date: Date
    let data: PrayerData?

    // Today's six times and the next one (tomorrow's Fajr after Isha).
    var state: (today: [Slot], next: Slot)? {
        guard let data else { return nil }
        let days = data.days.map { $0.enumerated().map { Slot(index: $0.offset, date: Date(timeIntervalSince1970: $0.element / 1000)) } }
        guard let t = days.firstIndex(where: { !$0.isEmpty && Calendar.current.isDate($0[0].date, inSameDayAs: date) }) else { return nil }
        if let n = days[t].first(where: { $0.date > date }) { return (days[t], n) }
        return t + 1 < days.count ? (days[t], days[t + 1][0]) : nil
    }
}

struct PrayerProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry { PrayerEntry(date: Date(), data: nil) }
    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        completion(PrayerEntry(date: Date(), data: read("prayer")))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let data: PrayerData? = read("prayer")
        let now = Date()
        // A new entry at each prayer time in the next two days, so "next" moves on its own.
        let times = (data?.days ?? []).flatMap { $0 }.map { Date(timeIntervalSince1970: $0 / 1000 + 1) }
            .filter { $0 > now && $0 < now.addingTimeInterval(2 * 86400) }
        let entries = [PrayerEntry(date: now, data: data)] + times.map { PrayerEntry(date: $0, data: data) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

struct PrayerView: View {
    @Environment(\.widgetFamily) var family
    let entry: PrayerEntry

    var body: some View {
        let lang = entry.data?.lang ?? "en"
        Group {
            if let data = entry.data, let s = entry.state {
                content(data, s.today, s.next)
            } else {
                Text(entry.data?.empty ?? "Open Sakina to see prayer times.\nافتح سكينة لعرض المواقيت.")
                    .font(.caption).foregroundStyle(.secondary)
            }
        }
        .sakina(lang)
    }

    func time(_ d: Date, _ lang: String) -> String {
        d.formatted(Date.FormatStyle(date: .omitted, time: .shortened, locale: locale(lang)))
    }

    func countdown(_ data: PrayerData, _ d: Date) -> Text {
        let parts = data.in.components(separatedBy: "{t}")
        return Text(parts.first ?? "") + Text(d, style: .relative) + Text(parts.count > 1 ? parts[1] : "")
    }

    @ViewBuilder
    func content(_ data: PrayerData, _ today: [Slot], _ next: Slot) -> some View {
        let name = data.names[next.index]
        switch family {
        case .accessoryInline:
            Text("\(name) \(time(next.date, data.lang))")
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 0) {
                    Text(name).font(.system(size: 11, weight: .medium)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(time(next.date, data.lang)).font(.system(size: 13, weight: .bold)).lineLimit(1).minimumScaleFactor(0.5)
                }.padding(4)
            }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text(data.next).font(.caption2).foregroundStyle(.secondary)
                Text("\(name)  \(time(next.date, data.lang))").font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                countdown(data, next.date).font(.caption).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        case .systemMedium:
            HStack(spacing: 16) {
                hero(data, next).frame(maxWidth: .infinity, alignment: .leading)
                VStack(spacing: 2) {
                    ForEach(today, id: \.index) { s in
                        let isNext = s.index == next.index && Calendar.current.isDate(s.date, inSameDayAs: next.date)
                        HStack {
                            Text(data.names[s.index])
                            Spacer(minLength: 6)
                            Text(time(s.date, data.lang)).monospacedDigit()
                        }
                        .font(.system(size: 13, weight: isNext ? .bold : .regular))
                        .foregroundStyle(isNext ? accent : (s.index == 1 ? Color.secondary : ink))
                    }
                }
                .frame(width: 130)
            }
        default:
            hero(data, next).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        }
    }

    func hero(_ data: PrayerData, _ next: Slot) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(data.next).font(.caption).foregroundStyle(.secondary)
            Spacer(minLength: 0)
            Text(data.names[next.index]).font(.system(size: 30, weight: .bold)).foregroundStyle(accent)
                .lineLimit(1).minimumScaleFactor(0.6)
            Text(time(next.date, data.lang)).font(.system(size: 20, weight: .semibold)).lineLimit(1)
            countdown(data, next.date).font(.caption).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
        }
    }
}

struct PrayerWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "PrayerWidget", provider: PrayerProvider()) { PrayerView(entry: $0) }
            .configurationDisplayName("Prayer times")
            .description("The next prayer and today's times.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline, .accessoryCircular])
    }
}

// MARK: - Tasbih

struct TasbihData: Codable {
    var lang: String
    var day: String
    var phrase: String
    var counts: [String: Int]
    var ar: String
    var en: String
    var title: String
    var t: Double
}

private func dayKey(_ d: Date) -> String {
    let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
    return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
}

struct CountTasbih: AppIntent {
    static var title: LocalizedStringResource = "Count tasbih"
    static var isDiscoverable = false

    // Quick taps run at the same time: the lock makes each one count.
    private static let lock = NSLock()

    func perform() async throws -> some IntentResult {
        Self.lock.withLock {
            guard var d: TasbihData = read("tasbih") else { return }
            let today = dayKey(Date())
            if d.day != today { d.day = today; d.counts = [:] }  // a new day starts at 0, as in the app
            d.counts[d.phrase, default: 0] += 1
            d.t = Date().timeIntervalSince1970 * 1000
            if let json = try? JSONEncoder().encode(d) { store?.set(String(data: json, encoding: .utf8), forKey: "tasbih") }
        }
        return .result()
    }
}

struct TasbihEntry: TimelineEntry {
    let date: Date
    let data: TasbihData?
    var count: Int {
        guard let d = data, d.day == dayKey(date) else { return 0 }
        return d.counts[d.phrase] ?? 0
    }
}

struct TasbihProvider: TimelineProvider {
    func placeholder(in context: Context) -> TasbihEntry { TasbihEntry(date: Date(), data: nil) }
    func getSnapshot(in context: Context, completion: @escaping (TasbihEntry) -> Void) {
        completion(TasbihEntry(date: Date(), data: read("tasbih")))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<TasbihEntry>) -> Void) {
        let data: TasbihData? = read("tasbih")
        let midnight = Calendar.current.startOfDay(for: Date().addingTimeInterval(86400))
        completion(Timeline(entries: [TasbihEntry(date: Date(), data: data), TasbihEntry(date: midnight, data: data)], policy: .never))
    }
}

struct TasbihView: View {
    @Environment(\.widgetFamily) var family
    let entry: TasbihEntry
    let cycle = 33

    var body: some View {
        let lang = entry.data?.lang ?? "en"
        Group {
            if let d = entry.data {
                Button(intent: CountTasbih()) {
                    if family == .systemMedium {
                        HStack(spacing: 16) {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(d.title).font(.caption).foregroundStyle(.secondary)
                                Text(d.ar).font(.system(size: 24, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.6)
                                if d.lang == "en" { Text(d.en).font(.subheadline).foregroundStyle(.secondary) }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            ring(lang, size: 100)
                        }
                    } else {
                        VStack(spacing: 6) {
                            Text(d.ar).font(.system(size: 18, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.5)
                            ring(lang, size: 86)
                        }
                    }
                }
                .buttonStyle(.plain)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                Text("Open Sakina, then Tasbih.\nافتح سكينة ثم التسبيح.").font(.caption).foregroundStyle(.secondary)
            }
        }
        .sakina(lang)
    }

    func ring(_ lang: String, size: CGFloat) -> some View {
        let n = entry.count
        let progress = n > 0 && n % cycle == 0 ? 1 : Double(n % cycle) / Double(cycle)
        return ZStack {
            Circle().stroke(accent.opacity(0.18), lineWidth: 6)
            Circle().trim(from: 0, to: progress)
                .stroke(accent, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .environment(\.layoutDirection, .leftToRight)  // starts at the top, clockwise, as in the app
            Text(n, format: .number.locale(locale(lang)))
                .font(.system(size: size * 0.32, weight: .bold)).monospacedDigit()
                .contentTransition(.numericText())
        }
        .frame(width: size, height: size)
    }
}

struct TasbihWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "TasbihWidget", provider: TasbihProvider()) { TasbihView(entry: $0) }
            .configurationDisplayName("Tasbih")
            .description("Tap to count your dhikr.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

@main
struct SakinaWidgets: WidgetBundle {
    var body: some Widget {
        PrayerWidget()
        TasbihWidget()
    }
}
