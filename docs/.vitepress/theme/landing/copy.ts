// UI strings of the landing shell and components, per locale. Product facts are
// NOT here (they live in data/platforms.json with sources); only labels.
// Extension spelled out: `check:sources` reaches this file through sources.ts under plain Node.
import { KNOWN_LOCALES, ROOT_LOCALE, type Locale } from '../../registry.ts'

export interface LandingCopy {
  updated: string
  /** Label before the author's name in the hero byline. */
  byline: string
  snapshotNote: string
  snapshotDate: string
  keyTakeaways: string
  compareTitle: string
  compareNote: string
  /** Heading of the comparison table's first column, the one naming each platform. */
  platform: string
  us: string
  bestFor: string
  pros: string
  cons: string
  sources: string
  /** A table row's or card's link to our own review of the platform; `{name}` is its name (`reviewLabel`). */
  review: string
  notPublished: string
  methodTitle: string
  /** Title of the same block on an article that compares no platforms. */
  methodTitleText: string
  calcTitle: string
  calcViews: string
  calcRate: string
  calcCap: string
  calcOut: string
  calcNote: string
  calcScenario: string
  calcSimpleScenario: string
  ctaTitle: string
  ctaLede: string
  ctaPrimary: string
  /** The same block on a page of the brands section: a business, not a creator, reads it. */
  bizCtaTitle: string
  bizCtaLede: string
  bizCtaPrimary: string
  bizCtaSecondary: string
  columns: Record<string, string>
  cis: { yes: string; no: string; partial: string; unknown: string }
  footerHome: string
  related: string
  hubAll: string
  calcProTitle: string
  calcClipsPerWeek: string
  calcPerClip: string
  calcPerWeek: string
  calcPerMonth: string
  calcNet: string
  calcThresholdNote: string
  calcCapped: string
  calcMinPayout: string
  budgetTitle: string
  budgetBudget: string
  budgetViews: string
  budgetClips: string
  budgetCpm: string
  budgetNote: string
  glossaryTitle: string
  /**
   * Default labels of the CTA keys that have no label of their own above (`links.ts` CTA_KEYS):
   * `tasks` reads `ctaPrimary`, `business` reads `bizCtaPrimary`, `founder` reads `bizCtaSecondary`.
   * Labels only: what a destination offers is said by the page, where the truth lint reads it.
   */
  actions: { signup: string; teams: string; traffic: string; store: string; community: string }
  /** The link of a feature tile or a flow step that opens a page of this site. */
  more: string
  /** Default headings of the two lists of the setup block (`setup.itemsTitle`, `setup.prepareTitle`). */
  setupItems: string
  setupPrepare: string
}

const columns = {
  en: {
    hit: 'A 1M-view clip pays',
    cpm: '$ per 1,000 views',
    rate: 'Rate per 1,000 views',
    threshold: 'View threshold',
    cap: 'Cap per clip',
    fee: 'Fee on payout',
    minPayout: 'Minimum payout',
    payoutMethods: 'Payout methods',
    payoutSpeed: 'Payout speed',
    cis: 'Pays in Russia / CIS',
    followers: 'Followers required',
    escrow: 'Budget locked upfront',
    networks: 'Platforms counted',
    verification: 'View verification',
    india: 'Pays in India',
    pakistan: 'Pays in Pakistan',
    bangladesh: 'Pays in Bangladesh',
    nigeria: 'Pays in Nigeria',
    kenya: 'Pays in Kenya',
    mena: 'Pays in Egypt / Arab countries',
    indonesia: 'Pays in Indonesia',
    philippines: 'Pays in the Philippines',
  },
  ru: {
    hit: 'Ролик на 1 млн просмотров',
    cpm: '$ за 1000 просмотров',
    rate: 'Ставка за 1000',
    threshold: 'Порог просмотров',
    cap: 'Потолок на ролик',
    fee: 'Комиссия с выплаты',
    minPayout: 'Минимум вывода',
    payoutMethods: 'Способы выплаты',
    payoutSpeed: 'Скорость выплаты',
    cis: 'Платит в РФ / СНГ',
    followers: 'Нужны подписчики',
    escrow: 'Бюджет заблокирован заранее',
    networks: 'Какие площадки в зачёте',
    verification: 'Как считают просмотры',
    india: 'Платит в Индию',
    pakistan: 'Платит в Пакистан',
    bangladesh: 'Платит в Бангладеш',
    nigeria: 'Платит в Нигерию',
    kenya: 'Платит в Кению',
    mena: 'Платит в Египет и арабские страны',
    indonesia: 'Платит в Индонезию',
    philippines: 'Платит на Филиппины',
  },
  uk: {
    hit: 'Ролик на 1 млн переглядів',
    cpm: '$ за 1000 переглядів',
    rate: 'Ставка за 1000',
    threshold: 'Поріг переглядів',
    cap: 'Стеля на ролик',
    fee: 'Комісія з виплати',
    minPayout: 'Мінімум виведення',
    payoutMethods: 'Способи виплати',
    payoutSpeed: 'Швидкість виплати',
    cis: 'Платить в Україну / СНД',
    followers: 'Потрібні підписники',
    escrow: 'Бюджет заблоковано заздалегідь',
    networks: 'Які майданчики в заліку',
    verification: 'Як рахують перегляди',
    india: 'Платить в Індію',
    pakistan: 'Платить у Пакистан',
    bangladesh: 'Платить у Бангладеш',
    nigeria: 'Платить у Нігерію',
    kenya: 'Платить у Кенію',
    mena: 'Платить у Єгипет і арабські країни',
    indonesia: 'Платить в Індонезію',
    philippines: 'Платить на Філіппіни',
  },
  // The platform is the grammatical subject (المنصة, feminine), hence تدفع.
  ar: {
    hit: 'مقطع بمليون مشاهدة',
    cpm: 'بالدولار لكل 1,000 مشاهدة',
    rate: 'السعر لكل 1,000 مشاهدة',
    threshold: 'حد المشاهدات',
    cap: 'الحد الأقصى لكل مقطع',
    fee: 'العمولة من الدفعة',
    minPayout: 'الحد الأدنى للسحب',
    payoutMethods: 'طرق الدفع',
    payoutSpeed: 'سرعة الدفع',
    cis: 'تدفع في روسيا ورابطة الدول المستقلة',
    followers: 'هل يلزم متابعون',
    escrow: 'الميزانية محجوزة مسبقًا',
    networks: 'المنصات المحتسبة',
    verification: 'كيف تُحتسب المشاهدات',
    india: 'تدفع في الهند',
    pakistan: 'تدفع في باكستان',
    bangladesh: 'تدفع في بنغلاديش',
    nigeria: 'تدفع في نيجيريا',
    kenya: 'تدفع في كينيا',
    mena: 'تدفع في مصر والدول العربية',
    indonesia: 'تدفع في إندونيسيا',
    philippines: 'تدفع في الفلبين',
  },
  // Figures in Spanish style (1000, 10.000), as the application's Spanish tree prints them, and
  // dollars as US$: a bare `$` reads as the local peso in Mexico, Argentina, Colombia or Chile.
  es: {
    hit: 'Un clip con 1 millón de vistas',
    cpm: 'US$ por cada 1000 vistas',
    rate: 'Tarifa por cada 1000 vistas',
    threshold: 'Umbral de vistas',
    cap: 'Tope por clip',
    fee: 'Comisión sobre el pago',
    minPayout: 'Pago mínimo',
    payoutMethods: 'Métodos de pago',
    payoutSpeed: 'Plazo de pago',
    cis: 'Paga en Rusia / CEI',
    followers: 'Seguidores necesarios',
    escrow: 'Presupuesto bloqueado por adelantado',
    networks: 'Redes que cuentan',
    verification: 'Verificación de vistas',
    india: 'Paga en India',
    pakistan: 'Paga en Pakistán',
    bangladesh: 'Paga en Bangladés',
    nigeria: 'Paga en Nigeria',
    kenya: 'Paga en Kenia',
    mena: 'Paga en Egipto / países árabes',
    indonesia: 'Paga en Indonesia',
    philippines: 'Paga en Filipinas',
  },
  // Figures in Indonesian style (1.000 and 0,70), as local clipping boards print them.
  id: {
    hit: 'Clip dengan 1 juta views',
    cpm: '$ per 1.000 views',
    rate: 'Tarif per 1.000 views',
    threshold: 'Minimal views',
    cap: 'Batas per clip',
    fee: 'Potongan dari bayaran',
    minPayout: 'Minimal penarikan',
    payoutMethods: 'Cara pembayaran',
    payoutSpeed: 'Kecepatan pembayaran',
    cis: 'Membayar ke Rusia / CIS',
    followers: 'Syarat followers',
    escrow: 'Budget dikunci di awal',
    networks: 'Platform yang dihitung',
    verification: 'Verifikasi views',
    india: 'Membayar ke India',
    pakistan: 'Membayar ke Pakistan',
    bangladesh: 'Membayar ke Bangladesh',
    nigeria: 'Membayar ke Nigeria',
    kenya: 'Membayar ke Kenya',
    mena: 'Membayar ke Mesir / negara Arab',
    indonesia: 'Membayar ke Indonesia',
    philippines: 'Membayar ke Filipina',
  },
}

export const LANDING_COPY: Record<Locale, LandingCopy> = {
  en: {
    updated: 'Updated',
    snapshotDate: 'Source snapshot',
    byline: 'By',
    snapshotNote: 'Competitor figures are taken from each platform’s own public pages on the date shown.',
    keyTakeaways: 'Key takeaways',
    compareTitle: 'Side by side',
    compareNote: 'Click a column to sort. A number in brackets opens its source page, listed under the same number for that platform in “How this comparison was built”.',
    platform: 'Platform',
    us: 'DareBay',
    bestFor: 'Best for',
    pros: 'Strong points',
    cons: 'Watch out for',
    sources: 'Sources',
    review: '{name} review →',
    notPublished: 'not published',
    methodTitle: 'How this comparison was built',
    methodTitleText: 'How we checked this',
    calcTitle: 'Example calculation for one DareBay clip',
    calcViews: 'Counted views on one clip',
    calcRate: 'Rate per 1,000 views',
    calcScenario: 'Example assumptions: the rate, threshold and cap are shown below. Compare them with the chosen campaign’s conditions.',
    calcSimpleScenario: 'Illustrative gross calculation using the displayed rate and cap. Check the campaign card: view eligibility, thresholds, approval and withdrawal fees affect what you receive.',
    calcCap: 'Cap per clip',
    calcOut: 'Example amount before withdrawal fees',
    calcNote: 'Formula: rate × views ÷ 1,000, never above the cap. Each campaign sets its own rate and, if it has one, its cap.',
    ctaTitle: 'Pick a campaign and get paid per view',
    ctaLede: 'No followers and no application. When a campaign is funded on DareBay, its budget is locked before it opens, and we count the views, not the brand.',
    ctaPrimary: 'See open campaigns →',
    bizCtaTitle: 'Creators make the clips and you pay per view',
    bizCtaLede: 'You set the rate, threshold and cap before launch, and the budget goes only to views on clips that cleared the threshold. Questions before you launch? Ask the founder on Telegram.',
    bizCtaPrimary: 'Discuss a launch →',
    bizCtaSecondary: 'Message the founder',
    columns: columns.en,
    cis: { yes: 'yes', no: 'no', partial: 'partly', unknown: 'not stated' },
    footerHome: 'darebay.com',
    related: 'More in this section',
    hubAll: 'All pages',
    calcProTitle: 'Clipping earnings calculator',
    calcClipsPerWeek: 'Clips per week',
    calcPerClip: 'Per clip',
    calcPerWeek: 'Per week',
    calcPerMonth: 'Per month, four weeks',
    calcNet: 'On hand after the {fee}% withdrawal fee',
    calcThresholdNote: 'Below the view threshold of {threshold} a clip earns nothing; once past it, every view from the first one counts.',
    calcCapped: 'at the cap',
    calcMinPayout: 'Minimum withdrawal {min} USDT',
    budgetTitle: 'Campaign budget calculator',
    budgetBudget: 'Budget, USDT',
    budgetViews: 'Paid views this budget buys',
    budgetClips: 'Clips at the cap to spend it all',
    budgetCpm: 'Cost per 1,000 views',
    budgetNote: 'Contest fee 0%: the whole budget goes to creators. Launching is free; in a wallet-backed contest the budget is locked on the platform before the start.',
    glossaryTitle: 'Terms',
    actions: { signup: 'Start on DareBay →', teams: 'For teams →', traffic: 'For traffic partners →', store: 'DareBay store →', community: 'Join our Discord' },
    more: 'Learn more →',
    setupItems: 'What’s included',
    setupPrepare: 'What to prepare',
  },
  ru: {
    updated: 'Обновлено',
    snapshotDate: 'Снимок источников',
    byline: 'Автор:',
    snapshotNote: 'Цифры других площадок сняты с их публичных страниц в указанную дату.',
    keyTakeaways: 'Главное',
    compareTitle: 'Площадки рядом',
    compareNote: 'Нажми на колонку, чтобы отсортировать. Номер в скобках открывает страницу-источник; в блоке «Как строили сравнение» она стоит под тем же номером у этой площадки.',
    platform: 'Площадка',
    us: 'DareBay',
    bestFor: 'Кому подходит',
    pros: 'Сильные стороны',
    cons: 'На что смотреть',
    sources: 'Источники',
    review: 'Обзор {name} →',
    notPublished: 'не публикует',
    methodTitle: 'Как строили сравнение',
    methodTitleText: 'Как мы это проверили',
    calcTitle: 'Пример расчёта для одного ролика на DareBay',
    calcViews: 'Засчитанных просмотров на ролике',
    calcRate: 'Ставка за 1000',
    calcScenario: 'Параметры примера: ставка, порог и потолок показаны ниже. Сравни их с условиями выбранного задания.',
    calcSimpleScenario: 'Пример расчёта по показанным ставке и потолку. Проверь карточку задания: правила зачёта просмотров, порог, приёмка и комиссия вывода влияют на сумму к получению.',
    calcCap: 'Потолок на ролик',
    calcOut: 'Сумма в примере до комиссии вывода',
    calcNote: 'Формула: ставка × просмотры ÷ 1000, но не выше потолка. Ставку и потолок, если он есть, задаёт каждое задание.',
    ctaTitle: 'Возьми задание и получай за просмотры',
    ctaLede: 'Подписчики и заявка не нужны. В кошельковом задании бюджет лежит на платформе до старта, просмотры считаются независимо.',
    ctaPrimary: 'Все задания →',
    bizCtaTitle: 'Ролики о продукте сделают авторы, а вы платите за просмотры',
    bizCtaLede: 'Ставку, порог и потолок на ролик вы задаёте до старта, а бюджет тратится только на просмотры роликов, которые взяли порог. Вопросы до запуска можно задать основателю в Telegram.',
    bizCtaPrimary: 'Обсудить запуск →',
    bizCtaSecondary: 'Написать основателю',
    columns: columns.ru,
    cis: { yes: 'да', no: 'нет', partial: 'частично', unknown: 'не указано' },
    footerHome: 'darebay.com',
    related: 'Ещё в этом разделе',
    hubAll: 'Все страницы',
    calcProTitle: 'Калькулятор заработка на нарезках',
    calcClipsPerWeek: 'Роликов в неделю',
    calcPerClip: 'За ролик',
    calcPerWeek: 'В неделю',
    calcPerMonth: 'В месяц, четыре недели',
    calcNet: 'На руки после комиссии вывода {fee}%',
    calcThresholdNote: 'Ниже порога {threshold} просмотров ролик не оплачивается; после порога считаются все просмотры с первого.',
    calcCapped: 'упёрся в потолок',
    calcMinPayout: 'Минимальный вывод {min} USDT',
    budgetTitle: 'Калькулятор бюджета кампании',
    budgetBudget: 'Бюджет, USDT',
    budgetViews: 'Оплаченных просмотров на этот бюджет',
    budgetClips: 'Роликов на потолке, чтобы потратить всё',
    budgetCpm: 'Цена за 1000 просмотров',
    budgetNote: 'Комиссия конкурса 0%: весь бюджет уходит авторам. Запуск бесплатный; в кошельковом конкурсе бюджет заблокирован на платформе до старта.',
    glossaryTitle: 'Термины',
    actions: { signup: 'Начать на DareBay →', teams: 'Командам →', traffic: 'Траферам →', store: 'Магазин DareBay →', community: 'Чат нарезчиков' },
    more: 'Подробнее →',
    setupItems: 'Что входит',
    setupPrepare: 'Что подготовить',
  },
  uk: {
    updated: 'Оновлено',
    snapshotDate: 'Знімок джерел',
    byline: 'Автор:',
    snapshotNote: 'Цифри інших майданчиків зняті з їхніх публічних сторінок у вказану дату.',
    keyTakeaways: 'Головне',
    compareTitle: 'Майданчики поруч',
    compareNote: 'Натисни на колонку, щоб відсортувати. Номер у дужках відкриває сторінку-джерело; у блоці «Як будували порівняння» вона стоїть під тим самим номером у цього майданчика.',
    platform: 'Майданчик',
    us: 'DareBay',
    bestFor: 'Кому підходить',
    pros: 'Сильні сторони',
    cons: 'На що зважати',
    sources: 'Джерела',
    review: 'Огляд {name} →',
    notPublished: 'не публікує',
    methodTitle: 'Як будували порівняння',
    methodTitleText: 'Як ми це перевірили',
    calcTitle: 'Приклад розрахунку для одного ролика на DareBay',
    calcViews: 'Зарахованих переглядів на ролику',
    calcRate: 'Ставка за 1000',
    calcScenario: 'Параметри прикладу: ставка, поріг і стеля показані нижче. Зістав їх з умовами обраного завдання.',
    calcSimpleScenario: 'Приклад розрахунку за показаними ставкою та стелею. Перевір картку завдання: правила зарахування переглядів, поріг, прийняття та комісія виведення впливають на суму до отримання.',
    calcCap: 'Стеля на ролик',
    calcOut: 'Сума в прикладі до комісії виведення',
    calcNote: 'Формула: ставка × перегляди ÷ 1000, але не вище стелі. Ставку і стелю, якщо вона є, задає кожне завдання.',
    ctaTitle: 'Візьми завдання й отримуй за перегляди',
    ctaLede: 'Підписники та заявка не потрібні. У гаманцевому завданні бюджет лежить на платформі до старту, перегляди рахуються незалежно.',
    ctaPrimary: 'Усі завдання →',
    bizCtaTitle: 'Ролики про продукт зроблять автори, а ви платите за перегляди',
    bizCtaLede: 'Ставку, поріг і стелю на ролик ви задаєте до старту, а бюджет іде лише на перегляди роликів, які взяли поріг. Питання до запуску можна поставити засновнику в Telegram.',
    bizCtaPrimary: 'Обговорити запуск →',
    bizCtaSecondary: 'Написати засновнику',
    columns: columns.uk,
    cis: { yes: 'так', no: 'ні', partial: 'частково', unknown: 'не вказано' },
    footerHome: 'darebay.com',
    related: 'Ще в цьому розділі',
    hubAll: 'Усі сторінки',
    calcProTitle: 'Калькулятор заробітку на нарізках',
    calcClipsPerWeek: 'Роликів на тиждень',
    calcPerClip: 'За ролик',
    calcPerWeek: 'На тиждень',
    calcPerMonth: 'На місяць, чотири тижні',
    calcNet: 'На руки після комісії виводу {fee}%',
    calcThresholdNote: 'Нижче порога {threshold} переглядів ролик не оплачується; після порога рахуються всі перегляди з першого.',
    calcCapped: 'вперся в стелю',
    calcMinPayout: 'Мінімальний вивід {min} USDT',
    budgetTitle: 'Калькулятор бюджету кампанії',
    budgetBudget: 'Бюджет, USDT',
    budgetViews: 'Оплачених переглядів на цей бюджет',
    budgetClips: 'Роликів на стелі, щоб витратити все',
    budgetCpm: 'Ціна за 1000 переглядів',
    budgetNote: 'Комісія конкурсу 0%: увесь бюджет іде авторам. Запуск безкоштовний; у гаманцевому конкурсі бюджет заблоковано на платформі до старту.',
    glossaryTitle: 'Терміни',
    actions: { signup: 'Почати на DareBay →', teams: 'Командам →', traffic: 'Траферам →', store: 'Магазин DareBay →', community: 'Чат нарізчиків' },
    more: 'Докладніше →',
    setupItems: 'Що входить',
    setupPrepare: 'Що підготувати',
  },
  // Arabic. Arrows that mean "onward" point left in a right-to-left line. The product buttons open
  // the English interface (the application has no Arabic one — `appLocaleOf` in the registry), and
  // both CTA ledes say so, so a reader is not surprised after the click. Terms: clip مقطع, view
  // مشاهدة, task مهمة, contest مسابقة, rate السعر, view threshold حد المشاهدات, cap per clip الحد
  // الأقصى لكل مقطع, withdrawal السحب; USDT, TON and Telegram stay in Latin script.
  ar: {
    updated: 'آخر تحديث',
    snapshotDate: 'لقطة المصادر',
    byline: 'بقلم',
    snapshotNote: 'أرقام المنصات الأخرى مأخوذة من صفحاتها العامة في التاريخ المذكور.',
    keyTakeaways: 'أهم النقاط',
    compareTitle: 'مقارنة جنبًا إلى جنب',
    compareNote: 'انقر على عمود لترتيب الجدول. الرقم بين القوسين يفتح صفحة المصدر، وتجدها بالرقم نفسه تحت اسم المنصة في قسم «كيف أُعدّت هذه المقارنة».',
    platform: 'المنصة',
    us: 'DareBay',
    bestFor: 'لمن تناسب',
    pros: 'نقاط القوة',
    cons: 'ما يجب الانتباه إليه',
    sources: 'المصادر',
    review: 'مراجعة {name} ←',
    notPublished: 'غير معلن',
    methodTitle: 'كيف أُعدّت هذه المقارنة',
    methodTitleText: 'كيف تحققنا من هذا',
    calcTitle: 'مثال حساب لمقطع واحد على DareBay',
    calcViews: 'المشاهدات المحتسبة لمقطع واحد',
    calcRate: 'السعر لكل 1,000 مشاهدة',
    calcScenario: 'افتراضات المثال: السعر وحد المشاهدات والسقف موضحة أدناه. قارنها بشروط المهمة التي تختارها.',
    calcSimpleScenario: 'مثال حساب إجمالي باستخدام السعر والسقف المعروضين. راجع بطاقة المهمة: أهلية المشاهدات والحد الأدنى والقبول ورسوم السحب تؤثر في المبلغ الذي تتلقاه.',
    calcCap: 'الحد الأقصى لكل مقطع',
    calcOut: 'قيمة المثال قبل رسوم السحب',
    calcNote: 'المعادلة: السعر × المشاهدات ÷ 1,000، دون تجاوز الحد الأقصى. كل مهمة تحدد سعرها، وحدّها الأقصى إن وُجد.',
    ctaTitle: 'خذ مهمة واحصل على أجر مقابل المشاهدات',
    ctaLede: 'لا حاجة إلى متابعين ولا إلى طلب انضمام. في المهمة الممولة من المحفظة تُحجز الميزانية على المنصة قبل أن تبدأ، والمشاهدات يحتسبها عدّاد مستقل. واجهة المنصة بالإنجليزية.',
    ctaPrimary: 'عرض كل المهام ←',
    bizCtaTitle: 'صنّاع المحتوى يُعدّون المقاطع وأنت تدفع مقابل المشاهدات',
    bizCtaLede: 'تحدد السعر وحد المشاهدات والحد الأقصى لكل مقطع قبل الإطلاق، ولا تُنفق الميزانية إلا على مشاهدات المقاطع التي تجاوزت الحد. لديك أسئلة قبل الإطلاق؟ اسأل المؤسس على Telegram. واجهة المنصة بالإنجليزية.',
    bizCtaPrimary: 'ناقش إطلاق حملتك ←',
    bizCtaSecondary: 'راسل المؤسس',
    columns: columns.ar,
    cis: { yes: 'نعم', no: 'لا', partial: 'جزئيًا', unknown: 'غير مذكور' },
    footerHome: 'darebay.com',
    related: 'المزيد في هذا القسم',
    hubAll: 'كل الصفحات',
    calcProTitle: 'حاسبة الأرباح من المقاطع',
    calcClipsPerWeek: 'عدد المقاطع أسبوعيًا',
    calcPerClip: 'لكل مقطع',
    calcPerWeek: 'أسبوعيًا',
    calcPerMonth: 'شهريًا (أربعة أسابيع)',
    calcNet: 'الصافي بعد عمولة السحب {fee}%',
    calcThresholdNote: 'تحت حد {threshold} مشاهدة لا يُدفع للمقطع شيء، وبعد تجاوزه تُحتسب كل المشاهدات من الأولى.',
    calcCapped: 'بلغ الحد الأقصى',
    calcMinPayout: 'الحد الأدنى للسحب {min} USDT',
    budgetTitle: 'حاسبة ميزانية الحملة',
    budgetBudget: 'الميزانية، USDT',
    budgetViews: 'المشاهدات المدفوعة التي تشتريها هذه الميزانية',
    budgetClips: 'عدد المقاطع عند الحد الأقصى لإنفاق الميزانية كلها',
    budgetCpm: 'التكلفة لكل 1,000 مشاهدة',
    budgetNote: 'عمولة المسابقة 0%: الميزانية كلها تذهب إلى صنّاع المحتوى. الإطلاق مجاني، وفي المسابقة الممولة من المحفظة تُحجز الميزانية على المنصة قبل البدء.',
    glossaryTitle: 'المصطلحات',
    actions: { signup: 'ابدأ على DareBay ←', teams: 'للفرق ←', traffic: 'لشركاء الزيارات ←', store: 'متجر DareBay ←', community: 'انضم إلى Discord' },
    more: 'اعرف المزيد ←',
    setupItems: 'ما يشمله',
    setupPrepare: 'ما الذي تجهّزه',
  },
  // Spanish for Spain and Latin America: «tú», no «vosotros», and the application's own terms
  // (contests-frontend locales/es): task tarea, view vista, clip clip, rate tarifa, view threshold
  // umbral de vistas, cap tope, wallet-backed con fondo en la plataforma, withdrawal retiro, wallet
  // billetera, Telegram Stars Estrellas de Telegram. The product buttons open the Spanish interface
  // under `/es`, so neither CTA lede mentions the interface language.
  es: {
    updated: 'Actualizado',
    snapshotDate: 'Fecha de las fuentes',
    byline: 'Por',
    snapshotNote: 'Las cifras de las demás plataformas se tomaron de sus propias páginas públicas en la fecha indicada.',
    keyTakeaways: 'Lo esencial',
    compareTitle: 'Comparación lado a lado',
    compareNote: 'Haz clic en una columna para ordenar. Un número entre corchetes abre su página de origen, que aparece con ese mismo número para esa plataforma en «Cómo se hizo esta comparación».',
    platform: 'Plataforma',
    us: 'DareBay',
    bestFor: 'Ideal para',
    pros: 'Puntos fuertes',
    cons: 'A tener en cuenta',
    sources: 'Fuentes',
    review: 'Reseña de {name} →',
    notPublished: 'no publicado',
    methodTitle: 'Cómo se hizo esta comparación',
    methodTitleText: 'Cómo lo comprobamos',
    calcTitle: 'Cálculo de ejemplo para un clip en DareBay',
    calcViews: 'Vistas contabilizadas de un clip',
    calcRate: 'Tarifa por cada 1000 vistas',
    calcScenario: 'Supuestos del ejemplo: la tarifa, el umbral y el tope aparecen abajo. Compáralos con las condiciones de la tarea que elijas.',
    calcSimpleScenario: 'Cálculo bruto ilustrativo con la tarifa y el tope mostrados. Revisa la ficha de la tarea: las reglas de las vistas válidas, el umbral, la aprobación y la comisión de retiro influyen en lo que recibes.',
    calcCap: 'Tope por clip',
    calcOut: 'Monto del ejemplo antes de la comisión de retiro',
    calcNote: 'Fórmula: tarifa × vistas ÷ 1000, nunca por encima del tope. Cada tarea fija su tarifa y, si lo tiene, su tope.',
    ctaTitle: 'Toma una tarea y cobra por vistas',
    ctaLede: 'Sin seguidores ni solicitud. En una tarea con fondo en la plataforma, el presupuesto queda bloqueado antes de que empieces; las vistas se cuentan de forma independiente.',
    ctaPrimary: 'Ver todas las tareas →',
    bizCtaTitle: 'Los creadores hacen los clips y tú pagas por vistas',
    bizCtaLede: 'Fijas la tarifa, el umbral y el tope por clip antes del lanzamiento, y el presupuesto solo se gasta en vistas de clips que superaron el umbral. ¿Tienes preguntas antes de lanzar? Escríbele al fundador por Telegram.',
    bizCtaPrimary: 'Hablar del lanzamiento →',
    bizCtaSecondary: 'Escribir al fundador',
    columns: columns.es,
    cis: { yes: 'sí', no: 'no', partial: 'en parte', unknown: 'no indicado' },
    footerHome: 'darebay.com',
    related: 'Más en esta sección',
    hubAll: 'Todas las páginas',
    calcProTitle: 'Calculadora de ganancias de clipping',
    calcClipsPerWeek: 'Clips por semana',
    calcPerClip: 'Por clip',
    calcPerWeek: 'Por semana',
    calcPerMonth: 'Por mes, cuatro semanas',
    calcNet: 'Neto tras la comisión de retiro del {fee}%',
    calcThresholdNote: 'Por debajo del umbral de {threshold} vistas un clip no gana nada; una vez superado, cuenta cada vista desde la primera.',
    calcCapped: 'en el tope',
    calcMinPayout: 'Retiro mínimo de {min} USDT',
    budgetTitle: 'Calculadora de presupuesto de campaña',
    budgetBudget: 'Presupuesto, USDT',
    budgetViews: 'Vistas pagadas que compra este presupuesto',
    budgetClips: 'Clips en el tope para gastarlo todo',
    budgetCpm: 'Costo por cada 1000 vistas',
    budgetNote: 'Comisión del concurso: 0%; todo el presupuesto va a los creadores. Lanzar es gratis; en un concurso con fondo en la plataforma, el presupuesto queda bloqueado antes del inicio.',
    glossaryTitle: 'Términos',
    actions: { signup: 'Empieza en DareBay →', teams: 'Para equipos →', traffic: 'Para socios de tráfico →', store: 'Tienda de DareBay →', community: 'Únete a nuestro Discord' },
    more: 'Más información →',
    setupItems: 'Qué incluye',
    setupPrepare: 'Qué preparar',
  },
  // Indonesian, addressed with «kamu», with the English trade words clippers there use themselves:
  // clip, clipper, campaign, views. Task is tugas, rate tarif, view threshold minimal views, cap
  // batas per clip, withdrawal penarikan, wallet balance saldo. The product buttons open the English
  // interface (`appLocaleOf` in the registry), and both CTA ledes say so.
  id: {
    updated: 'Diperbarui',
    snapshotDate: 'Tanggal sumber',
    byline: 'Oleh',
    snapshotNote: 'Angka platform lain diambil dari halaman publik mereka sendiri pada tanggal yang tertulis.',
    keyTakeaways: 'Intinya',
    compareTitle: 'Perbandingan berdampingan',
    compareNote: 'Klik kolom untuk mengurutkan. Angka dalam kurung membuka halaman sumbernya, dengan nomor yang sama untuk platform itu di "Cara perbandingan ini dibuat".',
    platform: 'Platform',
    us: 'DareBay',
    bestFor: 'Cocok untuk',
    pros: 'Kelebihan',
    cons: 'Yang perlu diperhatikan',
    sources: 'Sumber',
    review: 'Ulasan {name} →',
    notPublished: 'tidak dipublikasikan',
    methodTitle: 'Cara perbandingan ini dibuat',
    methodTitleText: 'Cara kami memeriksanya',
    calcTitle: 'Contoh hitungan satu clip di DareBay',
    calcViews: 'Views yang dihitung dari satu clip',
    calcRate: 'Tarif per 1.000 views',
    calcScenario: 'Asumsi contoh: tarif, minimal views, dan batasnya ada di bawah. Bandingkan dengan syarat tugas yang kamu pilih.',
    calcSimpleScenario: 'Hitungan kotor sebagai contoh, memakai tarif dan batas yang tertulis. Baca kartu tugasnya: views yang sah, minimal views, persetujuan, dan potongan penarikan mengubah jumlah yang kamu terima.',
    calcCap: 'Batas per clip',
    calcOut: 'Hasil contoh sebelum potongan penarikan',
    calcNote: 'Rumus: tarif × views ÷ 1.000, tidak pernah melebihi batas. Tiap tugas menetapkan tarifnya dan, kalau ada, batasnya.',
    ctaTitle: 'Ambil tugas, dibayar per views',
    ctaLede: 'Tanpa syarat followers dan tanpa seleksi. Pada tugas yang didanai di platform, budget dikunci sebelum kamu mulai, dan views dihitung oleh platform, bukan oleh pemberi tugas. Situsnya berbahasa Inggris.',
    ctaPrimary: 'Lihat semua tugas →',
    bizCtaTitle: 'Kreator membuat clip, kamu membayar per views',
    bizCtaLede: 'Kamu menentukan tarif, minimal views, dan batas per clip sebelum peluncuran, dan budget hanya terpakai untuk views dari clip yang lolos minimal. Ada pertanyaan sebelum mulai? Kirim pesan ke founder lewat Telegram (dalam bahasa Inggris).',
    bizCtaPrimary: 'Diskusikan campaign-mu →',
    bizCtaSecondary: 'Kirim pesan ke founder',
    columns: columns.id,
    cis: { yes: 'ya', no: 'tidak', partial: 'sebagian', unknown: 'tidak disebutkan' },
    footerHome: 'darebay.com',
    related: 'Lainnya di bagian ini',
    hubAll: 'Semua halaman',
    calcProTitle: 'Kalkulator penghasilan clipper',
    calcClipsPerWeek: 'Clip per minggu',
    calcPerClip: 'Per clip',
    calcPerWeek: 'Per minggu',
    calcPerMonth: 'Per bulan, empat minggu',
    calcNet: 'Bersih setelah potongan penarikan {fee}%',
    calcThresholdNote: 'Di bawah {threshold} views, clip tidak menghasilkan apa pun; setelah lewat, semua views dihitung sejak yang pertama.',
    calcCapped: 'sudah mencapai batas',
    calcMinPayout: 'Penarikan minimal {min} USDT',
    budgetTitle: 'Kalkulator budget campaign',
    budgetBudget: 'Budget, USDT',
    budgetViews: 'Views berbayar yang didapat dari budget ini',
    budgetClips: 'Jumlah clip di batas maksimal untuk menghabiskan semuanya',
    budgetCpm: 'Biaya per 1.000 views',
    budgetNote: 'Komisi tugas 0%: seluruh budget untuk kreator. Membuka tugas gratis; pada tugas yang didanai di platform, budget dikunci sebelum mulai.',
    glossaryTitle: 'Istilah',
    actions: { signup: 'Mulai di DareBay →', teams: 'Untuk tim →', traffic: 'Untuk mitra trafik →', store: 'Toko DareBay →', community: 'Gabung Discord kami' },
    more: 'Selengkapnya →',
    setupItems: 'Yang termasuk',
    setupPrepare: 'Yang perlu disiapkan',
  },
}

/**
 * How the calculators group a number (`toLocaleString`), per tree. Arabic is written with Latin
 * digits: the money beside every figure is formatted `$1,000.00` in every tree but Spanish
 * (`formatDollars`),
 * and the tables, the fact card and the sources this corpus quotes all use Latin digits too — a
 * calculator in Arabic-Indic digits (٥٠٬٠٠٠) would be the one place on the page that disagrees.
 * Spanish is `es-ES`, the number locale of the application's Spanish tree (contests-frontend
 * `uiNumberLocale`): 1000 bare, 10.000 with a point, a decimal comma — the prose's own style.
 */
export const NUMBER_LOCALE: Record<Locale, string> = {
  ru: 'ru-RU',
  uk: 'uk-UA',
  en: 'en-US',
  ar: 'ar-u-nu-latn',
  es: 'es-ES',
  id: 'id-ID',
}

/**
 * A dollar amount as a calculator prints it on a page in `locale`. Every tree keeps the `$` and the
 * English digits it always had — grouped (`$1,000.00`) or, for the one-clip calculator, plain
 * (`$1000.00`) — except Spanish: a bare `$` reads as the local peso in Mexico, Argentina, Colombia
 * or Chile, so a Spanish page writes `US$` and its own number style (`US$1000,00`, `US$10.000,00`),
 * as its prose and the comparison data do (coordinator rule, 2026-10-29). Indonesian keeps the bare
 * `$` its clippers write and takes its own number style (`$1.000,00`).
 */
export const formatDollars = (amount: number, locale: Locale, grouped = true): string =>
  locale === 'es' || locale === 'id'
    ? `${locale === 'es' ? 'US$' : '$'}${amount.toLocaleString(NUMBER_LOCALE[locale], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${grouped ? amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : amount.toFixed(2)}`

/**
 * The copy locale of a VitePress `lang`: the language itself when the build knows it, the root
 * locale otherwise (the stock 404 page, rendered outside every tree).
 */
export const localeOf = (lang: string): Locale =>
  (KNOWN_LOCALES as readonly string[]).includes(lang) ? (lang as Locale) : ROOT_LOCALE.language

/**
 * A day as the page's language writes a date: `04.09.2026` in Russian and Ukrainian, ISO elsewhere.
 * For every visible day of the shell, the hero's "updated" and a source's day alike, so one page
 * never prints the same kind of date two ways; `<time datetime>` keeps the ISO day for machines.
 */
export const formatDay = (date: string, locale: Locale): string =>
  (locale === 'ru' || locale === 'uk') && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').reverse().join('.') : date

/**
 * The hero's label without a bare trailing year: "Guide · 2026" prints "Guide". The hero shows the
 * day of the last change right beside it, so the year says nothing more, and on 1 January it makes a
 * page updated a week earlier look a year old. A full date ("counted December 25, 2026") stays.
 */
export const heroLabel = (kicker: string): string => kicker.replace(/\s*·\s*20\d\d$/, '')

// Russian typesetting of a display line. A short preposition or conjunction left at a line's end
// («Контент-завод на | DareBay», «для | рилс и | шортсов») and a compound broken at its hyphen
// («контент- | завод») read as mistakes in a heading. Display only: the page's title, its snippet
// and its Markdown source stay as written.
const SHORT_WORD = /(?<=^|[\s(«"\u00a0])(в|во|на|и|с|со|к|ко|о|об|у|по|за|от|до|из|а|но|не|для|без|при|или|что|как)\s+(?=\S)/giu
/**
 * A hyphenated compound with everything that must not part from it: the unit `.lp-nw` keeps whole.
 * The span is an inline-block (landing.css), and an atomic inline is a line-break opportunity on both
 * of its sides, even next to a no-break space. So the unit takes in the words bound to the compound by
 * a no-break space (`keepShortWords`) and the quote, bracket or punctuation around it. Without them a
 * phone set «Работа на | контент-заводе», the preposition hanging, and «контент-заводе | : вакансии»,
 * a line opening on the colon (review 2026-09-30).
 */
export const COMPOUND = /(?:[«(]?[\p{L}\d]+\u00a0)*[«(]?[\p{L}\d]+(?:-[\p{L}\d]+)+[»).,:;!?…]*/gu
// A name and the number that belongs to it: «GTA | 6» read as two things at a line's end.
const NAME_NUMBER = /(?<=\p{Lu}\p{L}+) (?=\d{1,2}(?![\d\p{L}-]))/gu
const escapeHtml = (text: string): string => text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!)

/** A Russian line with each short preposition or conjunction bound to the next word by a no-break space. */
export const keepShortWords = (text: string, locale: Locale): string =>
  locale === 'ru' ? text.replace(SHORT_WORD, (_, word: string) => `${word}\u00a0`) : text

/** A heading in any language with a name bound to the one- or two-digit number after it by a no-break space. */
export const keepNameNumbers = (text: string): string => text.replace(NAME_NUMBER, '\u00a0')

/** A heading as HTML: escaped, each name kept with its number, and in Russian with its short words bound and each compound unbroken with what binds to it (`COMPOUND`, `.lp-nw`). */
export const headingHtml = (text: string, locale: Locale): string => {
  const html = escapeHtml(keepNameNumbers(keepShortWords(text, locale)))
  return locale === 'ru' ? html.replace(COMPOUND, '<span class="lp-nw">$&</span>') : html
}

/** The text of a link to our review of the platform called `name`, on a page in `locale`. */
export const reviewLabel = (locale: Locale, name: string): string =>
  // A function, not a string: a replacement string would read a "$&" or "$$" in the name as a pattern.
  LANDING_COPY[locale].review.replace('{name}', () => name)
