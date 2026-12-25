import { useSettings } from './settings.jsx'

// UI string dictionary. These are interface labels (not scripture), so they
// are translated. {placeholders} are filled by the t() helper.
export const STRINGS = {
  en: {
    'tab.home': 'Home', 'tab.adhkar': 'Adhkar', 'tab.duas': 'Duʼa', 'tab.tasbih': 'Tasbih', 'tab.settings': 'Settings',

    'greeting.dawn': 'A blessed dawn', 'greeting.day': 'A peaceful day', 'greeting.dusk': 'A gentle evening', 'greeting.night': 'A restful night',
    'home.peace': 'Peace be upon you',
    'home.morning': 'Morning remembrance', 'home.evening': 'Evening remembrance',
    'home.adhkarSub': '{n} remembrances',
    'home.featured': 'Remembrance of the day',
    'home.foot': 'Made as a sadaqah jariyah.',

    'prayer.title': 'Prayer times', 'prayer.enable': 'Enable', 'prayer.locating': 'Locating…',
    'prayer.share': 'Share your location to see today’s prayer times.',
    'prayer.denied': 'Location was blocked. Allow it in your phone or browser settings to see prayer times.',
    'prayer.error': "Couldn't get your location — try again.",
    'prayer.next': 'Next prayer', 'prayer.in': 'in {t}',
    'notif.prayer': 'It’s time for {p}.',
    'p.fajr': 'Fajr', 'p.sunrise': 'Sunrise', 'p.dhuhr': 'Dhuhr', 'p.asr': 'Asr', 'p.maghrib': 'Maghrib', 'p.isha': 'Isha',

    'adhkar.choose': 'Choose morning or evening.', 'adhkar.other': 'Back to adhkar',
    'adhkar.enMorning': 'The English shows the morning wording. The Arabic above is the evening one.',
    'adhkar.tapDone': 'Tap when done', 'adhkar.tapN': 'Tap {n}×', 'adhkar.tapNext': 'Tap the ring or → for the next',
    'adhkar.accept': 'May Allah accept it from you.', 'adhkar.done.morning': 'You’ve completed the morning remembrance.', 'adhkar.done.evening': 'You’ve completed the evening remembrance.',
    'adhkar.again': 'Begin again',

    'duas.title': 'Duʼa', 'duas.subtitle': 'Supplications for the moments of the day.',
    'duas.count': '{n} duʼa', 'duas.countP': '{n} duʼas',

    'tasbih.title': 'Tasbih', 'tasbih.subtitle': 'Tap to count your dhikr.',
    'tasbih.reset': 'Reset {x}', 'tasbih.today': 'Today, all dhikr: {n}',
    'tasbih.ofCycle': 'of {c}', 'tasbih.cycles': '{n} × {c}', 'tasbih.shukr': 'Moment of shukr',

    'ref.hisn': 'Hisn al-Muslim',
    'ref.source': 'Hisn al-Muslim (Fortress of the Muslim), compiled by Saʼid bin Ali al-Qahtani — data via hisnmuslim.com',
    'app.name': 'Sakina · سكينة', 'share.via': 'via Sakina', 'share.copied': 'Copied', 'share.label': 'Share this duʼa',
    'notif.test': 'Reminders are working, alhamdulillah. 🌙', 'notif.testTitle': 'Sakina',
    'a11y.prev': 'Previous', 'a11y.next': 'Next', 'a11y.smaller': 'Smaller', 'a11y.larger': 'Larger', 'a11y.count': '{x}: {n} of {c}',
    'm.UmmAlQura': 'Umm al-Qura (Makkah)', 'm.Dubai': 'Dubai / UAE', 'm.MuslimWorldLeague': 'Muslim World League', 'm.Egyptian': 'Egyptian', 'm.Karachi': 'Karachi',
    'm.NorthAmerica': 'North America (ISNA)', 'm.Kuwait': 'Kuwait', 'm.Qatar': 'Qatar', 'm.Singapore': 'Singapore', 'm.Turkey': 'Turkey',

    'set.title': 'Settings',
    'set.theme': 'Theme', 'set.themeSub': 'Follows your device by default',
    'theme.system': 'System', 'theme.light': 'Light', 'theme.dark': 'Dark',
    'set.language': 'Language', 'set.languageSub': 'App interface language',
    'lang.en': 'English', 'lang.ar': 'العربية',
    'set.translation': 'Translation', 'set.translationSub': 'Show English under the Arabic',
    'set.transOff': 'Off', 'set.transOn': 'On',
    'set.size': 'Arabic size',
    'set.prayer': 'Prayer times', 'set.location': 'Location',
    'set.locSet': 'Location set', 'set.locNot': 'Not set', 'set.locUse': 'Use my location', 'set.locUpdate': 'Update',
    'calc.auto': 'Auto',
    'set.calc': 'Calculation method', 'set.calcSub': 'How prayer times are computed',
    'set.asr': 'Asr (madhhab)', 'set.asrSub': 'Hanafi makes Asr later', 'asr.standard': 'Standard', 'asr.hanafi': 'Hanafi',
    'daily.morning': 'Morning adhkar', 'daily.morningBody': 'Start your day with the morning remembrance.',
    'daily.quran': 'A little Quran', 'daily.quranBody': 'Read a page today, or even a few verses.',
    'daily.evening': 'Evening adhkar', 'daily.eveningBody': 'Take a few quiet minutes for the evening remembrance.',
    'daily.sleep': 'Before you sleep', 'daily.sleepBody': 'End your day with the adhkar before sleep.',
    'daily.title': 'Daily reminders', 'daily.sub': 'Adhkar and Quran, up to four a day',
    'daily.blocked': 'Notifications are blocked. Allow them for Sakina in your phone settings.',
    'daily.ask': 'Four gentle reminders a day?', 'daily.askSub': 'Morning adhkar, Quran, evening adhkar, and before sleep. You can change the times in Settings.',
    'daily.yes': 'Turn on', 'daily.no': 'Not now',
    'set.reminders': 'Reminders',
    'set.remPrayer': 'Prayer reminders', 'set.remPrayerSub': 'A notification at each prayer time',
    'set.test': 'Send a test notification', 'set.testSent': 'Sent — check your notifications',
    'set.remNote': 'Reminders fire in the installed app. On the web they’re saved but won’t notify.',
    'set.aboutText': 'All Arabic and English come verbatim from Hisn al-Muslim (Fortress of the Muslim), compiled by Saʼid bin Ali al-Qahtani. The duʼas for completing the Quran are not in that book; their sources are shown on each one. Nothing in the adhkar or duʼa is generated or paraphrased.',
    'set.madeAs': 'Made as a sadaqah jariyah. May it benefit you.',
    'set.privacy': 'Privacy', 'set.on': 'On', 'set.off': 'Off',
  },
  ar: {
    'tab.home': 'الرئيسية', 'tab.adhkar': 'الأذكار', 'tab.duas': 'الأدعية', 'tab.tasbih': 'التسبيح', 'tab.settings': 'الإعدادات',

    'greeting.dawn': 'فجرٌ مبارك', 'greeting.day': 'يومٌ مبارك', 'greeting.dusk': 'مساءٌ طيّب', 'greeting.night': 'ليلةٌ هانئة',
    'home.peace': 'ورحمة الله وبركاته',
    'home.morning': 'أذكار الصباح', 'home.evening': 'أذكار المساء',
    'home.adhkarSub': '{n} ذكرًا',
    'home.featured': 'ذِكر اليوم',
    'home.foot': 'صُنع صدقةً جارية.',

    'prayer.title': 'مواقيت الصلاة', 'prayer.enable': 'تفعيل', 'prayer.locating': 'جارٍ تحديد الموقع…',
    'prayer.share': 'شارك موقعك لعرض مواقيت الصلاة اليوم.',
    'prayer.denied': 'تم حظر الموقع. فعّله من إعدادات الهاتف أو المتصفح لعرض المواقيت.',
    'prayer.error': 'تعذّر تحديد الموقع — حاول مرة أخرى.',
    'prayer.next': 'الصلاة القادمة', 'prayer.in': 'بعد {t}',
    'notif.prayer': 'حان الآن وقت صلاة {p}.',
    'p.fajr': 'الفجر', 'p.sunrise': 'الشروق', 'p.dhuhr': 'الظهر', 'p.asr': 'العصر', 'p.maghrib': 'المغرب', 'p.isha': 'العشاء',

    'adhkar.choose': 'اختر الصباح أو المساء.', 'adhkar.other': 'العودة إلى الأذكار',
    'adhkar.enMorning': 'الترجمة الإنجليزية بصيغة الصباح، والنص العربي أعلاه بصيغة المساء.',
    'adhkar.tapDone': 'انقر عند الانتهاء', 'adhkar.tapN': 'كرّر {n} مرات', 'adhkar.tapN.other': 'كرّر {n} مرة', 'adhkar.tapNext': 'انقر الدائرة أو ← للتالي',
    'adhkar.accept': 'تقبّل الله منك.', 'adhkar.done.morning': 'أتممتَ أذكار الصباح.', 'adhkar.done.evening': 'أتممتَ أذكار المساء.',
    'adhkar.again': 'ابدأ من جديد',

    'duas.title': 'الأدعية', 'duas.subtitle': 'أدعية لأوقات اليوم.',
    'duas.count': 'دعاء واحد', 'duas.countP': '{n} أدعية', 'duas.countP.two': 'دعاءان', 'duas.countP.many': '{n} دعاءً',

    'tasbih.title': 'التسبيح', 'tasbih.subtitle': 'انقر لتعدّ ذِكرك.',
    'tasbih.reset': 'تصفير {x}', 'tasbih.today': 'اليوم، مجموع الأذكار: {n}',
    'tasbih.ofCycle': 'من {c}', 'tasbih.cycles': '{n} × {c}', 'tasbih.shukr': 'لحظة شُكر',

    'ref.hisn': 'حصن المسلم',
    'ref.source': '«حصن المسلم» لسعيد بن علي القحطاني — عبر hisnmuslim.com',
    'app.name': 'سكينة', 'share.via': 'عبر تطبيق سكينة', 'share.copied': 'تم النسخ', 'share.label': 'مشاركة',
    'notif.test': 'التنبيهات تعمل، والحمد لله. 🌙', 'notif.testTitle': 'سكينة',
    'a11y.prev': 'السابق', 'a11y.next': 'التالي', 'a11y.smaller': 'تصغير', 'a11y.larger': 'تكبير', 'a11y.count': '{x}: {n} من {c}',
    'm.UmmAlQura': 'أم القرى (مكة)', 'm.Dubai': 'دبي / الإمارات', 'm.MuslimWorldLeague': 'رابطة العالم الإسلامي', 'm.Egyptian': 'الهيئة المصرية', 'm.Karachi': 'كراتشي',
    'm.NorthAmerica': 'أمريكا الشمالية (ISNA)', 'm.Kuwait': 'الكويت', 'm.Qatar': 'قطر', 'm.Singapore': 'سنغافورة', 'm.Turkey': 'تركيا',

    'set.title': 'الإعدادات',
    'set.theme': 'المظهر', 'set.themeSub': 'يتبع جهازك تلقائيًا',
    'theme.system': 'تلقائي', 'theme.light': 'فاتح', 'theme.dark': 'داكن',
    'set.language': 'اللغة', 'set.languageSub': 'لغة واجهة التطبيق',
    'lang.en': 'English', 'lang.ar': 'العربية',
    'set.translation': 'الترجمة', 'set.translationSub': 'إظهار الإنجليزية تحت العربية',
    'set.transOff': 'إيقاف', 'set.transOn': 'تشغيل',
    'set.size': 'حجم الخط العربي',
    'set.prayer': 'مواقيت الصلاة', 'set.location': 'الموقع',
    'set.locSet': 'تم تحديد الموقع', 'set.locNot': 'غير محدّد', 'set.locUse': 'استخدم موقعي', 'set.locUpdate': 'تحديث',
    'calc.auto': 'تلقائي',
    'set.calc': 'طريقة الحساب', 'set.calcSub': 'كيفية حساب مواقيت الصلاة',
    'set.asr': 'العصر (المذهب)', 'set.asrSub': 'المذهب الحنفي يؤخّر العصر', 'asr.standard': 'الجمهور', 'asr.hanafi': 'حنفي',
    'daily.morning': 'أذكار الصباح', 'daily.morningBody': 'ابدأ يومك بأذكار الصباح.',
    'daily.quran': 'وِرد القرآن', 'daily.quranBody': 'اقرأ اليوم صفحة من القرآن، أو بضع آيات.',
    'daily.evening': 'أذكار المساء', 'daily.eveningBody': 'خذ دقائق هادئة لأذكار المساء.',
    'daily.sleep': 'قبل النوم', 'daily.sleepBody': 'اختم يومك بأذكار النوم.',
    'daily.title': 'التذكيرات اليومية', 'daily.sub': 'للأذكار والقرآن، حتى أربع مرات في اليوم',
    'daily.blocked': 'التنبيهات محظورة. اسمح بها لتطبيق سكينة من إعدادات الهاتف.',
    'daily.ask': 'أربعة تذكيرات لطيفة في اليوم؟', 'daily.askSub': 'أذكار الصباح، والقرآن، وأذكار المساء، وقبل النوم. يمكنك تغيير الأوقات من الإعدادات.',
    'daily.yes': 'تفعيل', 'daily.no': 'ليس الآن',
    'set.reminders': 'التنبيهات',
    'set.remPrayer': 'تنبيهات الصلاة', 'set.remPrayerSub': 'تنبيه عند كل وقت صلاة',
    'set.test': 'إرسال تنبيه تجريبي', 'set.testSent': 'تم الإرسال — تحقّق من التنبيهات',
    'set.remNote': 'تعمل التنبيهات في التطبيق المثبَّت. على الويب تُحفظ التفضيلات دون إرسال تنبيهات.',
    'set.aboutText': 'جميع النصوص العربية والإنجليزية منقولة حرفيًّا من «حصن المسلم» لسعيد بن علي القحطاني. أما أدعية ختم القرآن فليست في الكتاب، ومصدر كلٍّ منها مذكور معه. لا شيء في الأذكار أو الأدعية مُولّد أو مُعاد صياغته.',
    'set.madeAs': 'صُنع صدقةً جارية. نفع الله به.',
    'set.privacy': 'الخصوصية', 'set.on': 'تشغيل', 'set.off': 'إيقاف',
  },
}

export const arDigits = (s) => String(s).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c])

export function useT() {
  const { settings } = useSettings()
  const lang = settings.uiLang === 'ar' ? 'ar' : 'en'
  const dict = STRINGS[lang]
  const num = (v) => (lang === 'ar' ? arDigits(v) : v)
  const t = (key, vars) => {
    // Arabic has several plural forms: 'key.two', 'key.many'… win when present.
    const plural = vars?.n != null && dict[`${key}.${new Intl.PluralRules(lang).select(vars.n)}`]
    let s = plural || (dict[key] ?? STRINGS.en[key] ?? key)
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, num(v))
    return s
  }
  return { t, lang, num }
}
