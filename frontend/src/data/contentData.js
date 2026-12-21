// Multilingual (TR, EN, DE, RU, AR) SEO & GEO Content Engine
// Generates 100 News Articles and 100 Blog Guides per language (500 News + 500 Blog localized entries)
// Each topic is strictly paired with matching high-resolution editorial visuals.

const TOPICS = [
  {
    key: "whatsapp-ai",
    image: "https://images.unsplash.com/photo-1611746872915-64382b5c76da?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "WhatsApp AI", en: "WhatsApp AI", de: "WhatsApp KI", ru: "WhatsApp ИИ", ar: "ذكاء واتساب" },
    focus: {
      tr: ["WhatsApp AI Randevu Asistanı", "7/24 Otomatik Mesajlaşma", "Sesli ve Metin Yanıt Otomasyonu", "Müşteri Sorularına Anında Cevap", "WhatsApp Hatırlatma Akışları", "Meta Cloud API Entegrasyonu", "Çok Dilli WhatsApp Karşılama", "İptal ve Erteleme Botu", "Yoğun Saatlerde Sıfır Kayıp", "Yapay Zeka ile Dönüşüm Artışı"],
      en: ["WhatsApp AI Booking Assistant", "24/7 Automated Messaging", "Instant Customer Reply Automation", "Smart Slot Confirmation Flows", "WhatsApp Reminder Workflows", "Meta Cloud API Integration", "Multilingual WhatsApp Concierge", "Automated Rescheduling Bot", "Zero Missed Leads at Peak Hours", "AI-Driven Booking Conversion"],
      de: ["WhatsApp KI-Terminassistent", "24/7 Automatische Nachrichten", "Sofortige Kundenantworten mit KI", "Smarte Terminbestätigungen", "WhatsApp-Erinnerungsflows", "Meta Cloud API Integration", "Mehrsprachiger WhatsApp-Bot", "Automatische Terminverschiebung", "Keine verpassten Anfragen mehr", "Höhere Buchungsrate durch KI"],
      ru: ["WhatsApp ИИ-ассистент записи", "Автоответчик 24/7 для клиентов", "Мгновенные ответы ИИ в мессенджере", "Умные подтверждения визитов", "Напоминания в WhatsApp", "Интеграция Meta Cloud API", "Мультиязычный WhatsApp-бот", "Автоматический перенос записи", "Ноль упущенных заявок в час пик", "Рост конверсии с помощью ИИ"],
      ar: ["مساعد واتساب الذكي للمواعيد", "الرد الآلي على مدار الساعة", "أتمتة إجابات العملاء الفورية", "تأكيد المواعيد الذكي عبر واتساب", "تذكيرات المواعيد التلقائية", "تكامل Meta Cloud API الرسمي", "استقبال العملاء متعدد اللغات", "إعادة جدولة المواعيد تلقائياً", "عدم فقدان أي عميل وقت الذروة", "رفع معدل الحجز بالذكاء الاصطناعي"],
    },
  },
  {
    key: "salon-beauty",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Güzellik & Kuaför", en: "Beauty & Salon", de: "Beauty & Salon", ru: "Салоны красоты", ar: "الصالونات والتجميل" },
    focus: {
      tr: ["Kuaför Salonlarında Dijital Randevu", "Güzellik Merkezlerinde Doluluk Oranı", "Personel Bazlı Koltuk Planlama", "Ek Hizmet Satışıyla Sepet Artışı", "Güzellik Salonları İçin Sadakat Kartı", "Estetik İşlemlerde Ön Bilgilendirme", "Salonlarda Stok ve Sarf Takibi", "Hafta Sonu Yoğunluk Yönetimi", "VIP Müşteri Segmentasyonu", "Kişiselleştirilmiş Bakım Hatırlatmaları"],
      en: ["Digital Scheduling for Hair Salons", "Maximizing Beauty Center Occupancy", "Chair & Stylist Roster Planning", "Upselling Add-On Treatments", "Digital Loyalty Cards for Salons", "Pre-Treatment Client Briefings", "Salon Product Inventory Tracking", "Weekend Peak Capacity Control", "VIP Beauty Client Segmentation", "Personalized Care Reminders"],
      de: ["Digitale Terminbuchung im Friseursalon", "Auslastung im Kosmetikstudio steigern", "Mitarbeiter- und Stuhlplanung", "Zusatzleistungen clever anbieten", "Digitale Treuekarten für Salons", "Vorab-Infos für Behandlungen", "Verbrauchs- & Lagerkontrolle", "Wochenend-Spitzen optimal steuern", "VIP-Kundensegmentierung", "Personalisierte Pflege-Erinnerungen"],
      ru: ["Онлайн-запись для салонов красоты", "Рост загрузки бьюти-центров", "Планирование графиков мастеров", "Допродажа дополнительных услуг", "Цифровые карты лояльности", "Инструктаж перед процедурами", "Учёт расходников в салоне", "Управление загрузкой в выходные", "Сегментация VIP-клиентов", "Персональные напоминания об уходе"],
      ar: ["الحجز الرقمي لصالونات التجميل", "رفع نسبة الإشغال في مراكز التجميل", "جدولة الكراسي والموظفين بذكاء", "زيادة قيمة الفاتورة بالخدمات الإضافية", "بطاقات الولاء الرقمية للصالونات", "تعليمات ما قبل الجلسة تلقائياً", "متابعة مخزون مستحضرات الصالون", "إدارة ذروة عطلة نهاية الأسبوع", "تصنيف عملاء VIP في الصالون", "تذكيرات العناية الشخصية الدورية"],
    },
  },
  {
    key: "clinic-health",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Klinik & Sağlık", en: "Clinics & Health", de: "Klinik & Gesundheit", ru: "Клиники и медицина", ar: "العيادات والصحة" },
    focus: {
      tr: ["Diş Kliniklerinde Randevu Otomasyonu", "Hasta Gelmeme Oranını %65 Düşürme", "Doktor ve Oda Çakışma Önleme", "Kontrol Muayenesi Otomatik Hatırlatma", "Fizyoterapi Seans Takip Sistemi", "Diyetisyenler İçin Online Takip", "Psikolog ve Danışmanlık Takvimi", "Hasta KVKK ve Veri Güvenliği", "Kliniklerde Dijital Anamnez Akışı", "Çok Hekimli Klinik Yönetimi"],
      en: ["Appointment Automation for Dental Clinics", "Cutting Patient No-Shows by 65%", "Doctor & Room Conflict Prevention", "Automated Follow-Up Checkup Alerts", "Physiotherapy Session Tracking", "Online Scheduling for Dietitians", "Therapist & Counseling Calendars", "Healthcare Privacy & Data Security", "Digital Patient Intake Workflows", "Multi-Doctor Clinic Coordination"],
      de: ["Terminautomatisierung für Zahnkliniken", "Patientenausfälle um 65 % senken", "Arzt- und Raumkonflikte vermeiden", "Automatische Kontroll-Erinnerungen", "Physiotherapie-Sitzungsverwaltung", "Online-Buchung für Ernährungsberater", "Kalender für Psychologen & Berater", "Datenschutz & DSGVO in Kliniken", "Digitale Patientenaufnahme", "Koordination mehrerer Behandler"],
      ru: ["Автоматизация записи в стоматологиях", "Снижение неявок пациентов на 65%", "Исключение накладок врачей и кабинетов", "Автонапоминания о повторном приёме", "Учёт курсов физиотерапии", "Онлайн-расписание для диетологов", "Календарь для психологов", "Защита медицинских данных", "Цифровой приём пациентов", "Управление многопрофильной клиникой"],
      ar: ["أتمتة المواعيد لعيادات الأسنان", "تقليل تغيب المرضى بنسبة 65%", "منع تعارض الأطباء والغرف", "تذكيرات المراجعة الدورية التلقائية", "متابعة جلسات العلاج الطبيعي", "جدولة إلكترونية لأخصائيي التغذية", "تقويم العيادات النفسية والاستشارية", "أمن وخصوصية بيانات المرضى", "رقمنة استقبال المرضى في العيادة", "إدارة العيادات متعددة الأطباء"],
    },
  },
  {
    key: "online-meet",
    image: "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Online Görüşme", en: "Online Meetings", de: "Online-Termine", ru: "Онлайн-встречи", ar: "الاجتماعات عن بُعد" },
    focus: {
      tr: ["Otomatik Google Meet Link Üretimi", "Uzaktan Danışmanlık Gelir Modeli", "Online Eğitim ve Koçluk Randevuları", "Saat Dilimi Uyumlu Global Rezervasyon", "Takvim Senkronizasyonu (.ics & Google)", "Tek Tıkla Video Görüşmeye Katılım", "Hibrit Fiziksel + Online Hizmet Kurgusu", "Online Seans Öncesi Ödeme ve Onay", "Avukat ve Mali Müşavir Online Görüşme", "Kesintisiz Uzaktan Müşteri Deneyimi"],
      en: ["Automated Google Meet Link Creation", "Scaling Remote Consultation Revenue", "Online Coaching & Tutoring Bookings", "Timezone-Aware Global Scheduling", "Two-Way Google & Apple Calendar Sync", "One-Click Video Session Access", "Hybrid In-Person + Online Services", "Pre-Session Confirmation Workflows", "Legal & Financial Remote Consults", "Seamless Virtual Client Experience"],
      de: ["Automatische Google-Meet-Links", "Umsatz mit Online-Beratung steigern", "Online-Coaching & Nachhilfe buchen", "Zeitzonensichere globale Buchung", "Google- & Apple-Kalender-Sync", "Ein-Klick-Zugang zum Videotermin", "Hybride Vor-Ort- & Online-Services", "Vorab-Bestätigung für Online-Termine", "Remote-Termine für Kanzleien", "Nahtloses virtuelles Kundenerlebnis"],
      ru: ["Автогенерация ссылок Google Meet", "Рост дохода от онлайн-консультаций", "Бронирование онлайн-коучинга", "Глобальная запись с учётом часовых поясов", "Синхронизация с Google и Apple Calendar", "Вход на видеовстречу в один клик", "Гибридные офлайн и онлайн услуги", "Подтверждение онлайн-сессий", "Удалённые консультации юристов", "Безупречный цифровой клиентский опыт"],
      ar: ["إنشاء روابط Google Meet تلقائياً", "تنمية عوائد الاستشارات عن بُعد", "حجز جلسات التدريب والكوتشينغ أونلاين", "جدولة عالمية متوافقة مع المناطق الزمنية", "مزامنة تقويم Google وApple تلقائياً", "دخول الاجتماع المرئي بنقرة واحدة", "دمج الخدمات الحضورية والإلكترونية", "تأكيد الجلسات الإلكترونية مسبقاً", "الاستشارات القانونية والمالية عن بُعد", "تجربة عملاء رقمية سلسة ومتكاملة"],
    },
  },
  {
    key: "finance-cari",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Finans & Cari", en: "Finance & Ledger", de: "Finanzen & Kasse", ru: "Финансы и учёт", ar: "المالية والحسابات" },
    focus: {
      tr: ["Randevu Sonrası Otomatik Gelir Kaydı", "Müşteri ve Tedarikçi Cari Takibi", "Kasa, Nakit, Kart ve IBAN Raporlama", "Personel Bazlı Ciro ve Prim Analizi", "Aylık Kâr-Zarar Özeti Nasıl Okunur?", "Alacak ve Borç Hatırlatma Disiplini", "Excel ve PDF Finansal Dışa Aktarım", "Kasiyer Rolü ile Güvenli Tahsilat", "Hizmet Kârlılık Analizi", "Dijital Muhasebe ile Zaman Tasarrufu"],
      en: ["Auto Revenue Logging After Completion", "Customer & Supplier Ledger Tracking", "Cash, Card & Bank Transfer Reports", "Staff Revenue & Commission Analytics", "Reading Monthly Profit & Loss Summaries", "Structured Receivables Management", "Excel & PDF Financial Exports", "Role-Based Cashier Payment Controls", "Service-Level Profitability Analysis", "Saving Hours with Digital Accounting"],
      de: ["Automatische Umsatzbuchung nach Termin", "Kunden- & Lieferantenkonten im Blick", "Bar-, Karten- & Überweisungsberichte", "Umsatz- und Provisionsanalyse je Team", "Monatliche GuV einfach auswerten", "Forderungen strukturiert verwalten", "Excel- & PDF-Finanzexporte", "Kassierer-Rolle für sichere Abrechnung", "Rentabilität einzelner Leistungen", "Zeitsparen mit digitaler Buchführung"],
      ru: ["Автоучёт выручки после визита", "Контроль баланса клиентов и поставщиков", "Отчёты по наличным, картам и переводам", "Аналитика выручки и комиссий мастеров", "Как читать ежемесячный отчёт P&L", "Дисциплина контроля задолженностей", "Экспорт финансов в Excel и PDF", "Роль кассира для безопасного приёма оплат", "Анализ прибыльности каждой услуги", "Экономия времени с цифровым учётом"],
      ar: ["تسجيل الإيرادات تلقائياً بعد إتمام الموعد", "متابعة حسابات العملاء والموردين", "تقارير النقد والبطاقات والتحويل البنكي", "تحليل إيرادات وعمولات الموظفين", "قراءة ملخص الأرباح والخسائر الشهري", "إدارة الذمم والمدفوعات بانضباط", "تصدير التقارير المالية إلى Excel وPDF", "صلاحيات الكاشير للتحصيل الآمن", "تحليل ربحية كل خدمة على حدة", "توفير الوقت بالمحاسبة الرقمية"],
    },
  },
  {
    key: "enterprise-branch",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Çoklu Şube", en: "Multi-Branch", de: "Filialen & Enterprise", ru: "Сеть филиалов", ar: "إدارة الفروع" },
    focus: {
      tr: ["Tek Panelden Tüm Şubeleri Yönetme", "Şubeler Arası Performans Kıyaslama", "Merkezi Fiyat ve Hizmet Standartları", "Enterprise Paket ile Sınırsız Ölçeklenme", "Şube Bazlı Personel Yetkilendirme", "Franchise Markaları İçin Tek Altyapı", "Bölgesel Randevu Yoğunluk Haritası", "Bayi ve Satış Ağı Komisyon Yönetimi", "Kurumsal SLA ve Kesintisiz Erişim", "Yeni Şube Açılışını 10 Dakikada Tamamlama"],
      en: ["Managing All Branches From One Hub", "Cross-Branch Performance Benchmarking", "Centralized Service & Pricing Standards", "Unlimited Scaling with Enterprise", "Branch-Scoped Staff Permissions", "Unified Infrastructure for Franchises", "Regional Booking Demand Mapping", "Agency & Partner Commission Tracking", "Enterprise SLA & High Availability", "Launching a New Branch in 10 Minutes"],
      de: ["Alle Filialen aus einem Cockpit steuern", "Filial-Performance im direkten Vergleich", "Zentrale Preis- und Servicestandards", "Unbegrenzt skalieren mit Enterprise", "Filialbezogene Mitarbeiterrechte", "Einheitliche Plattform für Franchises", "Regionale Auslastungsanalysen", "Partner- & Agenturprovisionen", "Enterprise-SLA & Ausfallsicherheit", "Neue Filiale in 10 Minuten live schalten"],
      ru: ["Управление всеми филиалами из одного окна", "Сравнение эффективности филиалов", "Единые стандарты цен и услуг", "Масштабирование на тарифе Enterprise", "Права доступа сотрудников по филиалам", "Единая платформа для франшиз", "Региональная карта спроса на записи", "Учёт комиссий агентов и партнёров", "Корпоративный SLA и отказоустойчивость", "Запуск нового филиала за 10 минут"],
      ar: ["إدارة جميع الفروع من لوحة واحدة", "مقارنة أداء الفروع بدقة فورية", "توحيد معايير الأسعار والخدمات مركزياً", "توسع غير محدود مع باقة Enterprise", "صلاحيات الموظفين لكل فرع على حدة", "بنية موحدة لسلاسل الفرنشايز", "تحليل الطلب الجغرافي على المواعيد", "متابعة عمولات الوكلاء وشبكات المبيعات", "اتفاقية مستوى خدمة مؤسسية موثوقة", "افتتاح فرع جديد رقمياً خلال 10 دقائق"],
    },
  },
  {
    key: "loyalty-crm",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Sadakat & CRM", en: "Loyalty & CRM", de: "Treue & CRM", ru: "Лояльность и CRM", ar: "الولاء وعلاقات العملاء" },
    focus: {
      tr: ["Dijital Puan ve Ödül Kodu Stratejisi", "Tekrar Ziyaret Oranını %40 Artırma", "CSV ile Mevcut Rehberi Hızlı İçe Aktarma", "AI Kampanya Metni ve Görsel Üretimi", "Kayıp Müşterileri Geri Kazanma Akışı", "Doğum Günü ve Özel Gün Kampanyaları", "Müşteri Ziyaret Geçmişi Analizi", "Walk-In (Kapıdan Gelen) Müşteri Kaydı", "Hedefli WhatsApp Kampanya Yönetimi", "Uzun Vadeli Marka Bağlılığı İnşası"],
      en: ["Digital Points & Reward Code Strategy", "Boosting Repeat Visit Rates by 40%", "Fast CSV Contact Import Workflows", "AI Campaign Copy & Visual Generation", "Win-Back Campaigns for Lapsed Clients", "Birthday & Seasonal Loyalty Offers", "Customer Visit History Intelligence", "Walk-In Customer Instant Capture", "Segmented WhatsApp Broadcasts", "Building Long-Term Brand Affinity"],
      de: ["Digitale Punkte- & Gutscheincodes", "Wiederkehrrate um 40 % steigern", "Schneller CSV-Kontaktimport", "KI-Kampagnentexte & Visuals erstellen", "Rückgewinnung inaktiver Kunden", "Geburtstags- & Saisonaktionen", "Besuchshistorie intelligent nutzen", "Walk-In-Kunden sofort erfassen", "Zielgerichtete WhatsApp-Kampagnen", "Langfristige Markenbindung aufbauen"],
      ru: ["Стратегия бонусных баллов и промокодов", "Рост повторных визитов на 40%", "Быстрый импорт базы клиентов из CSV", "Генерация текстов и баннеров с ИИ", "Возврат «спящих» клиентов", "Акции ко дню рождения и праздникам", "Аналитика истории посещений", "Мгновенная регистрация гостей без записи", "Сегментированные рассылки в WhatsApp", "Построение долгосрочной лояльности"],
      ar: ["استراتيجية النقاط وأكواد المكافآت الرقمية", "رفع معدل الزيارات المتكررة بنسبة 40%", "استيراد قائمة العملاء بسرعة عبر CSV", "توليد نصوص وصور الحملات بالذكاء الاصطناعي", "استعادة العملاء غير النشطين تلقائياً", "عروض أعياد الميلاد والمناسبات الخاصة", "تحليل سجل زيارات كل عميل", "تسجيل العملاء الحضوريين الفوري", "حملات واتساب موجهة حسب الفئة", "بناء ولاء طويل الأمد للعلامة التجارية"],
    },
  },
  {
    key: "seo-geo",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "SEO & GEO", en: "SEO & GEO", de: "SEO & GEO", ru: "SEO и GEO", ar: "تحسين البحث SEO وGEO" },
    focus: {
      tr: ["Yerel SEO ile Google Haritalar'da İlk Sıra", "GEO: Yapay Zeka Aramalarında Önerilme", "Özel İşletme Linki (Slug) ile Marka Güveni", "Schema.org ve Yapılandırılmış Veri Gücü", "Çok Dilli Web Sitesi ile Turist Müşteri Kazanımı", "Mobil Hız ve Core Web Vitals Optimizasyonu", "Müşteri Yorumları ve Güven Sinyalleri", "İçerik Pazarlaması ile Organik Randevu", "Google Takvim ve Arama Entegrasyonu", "Dijital Görünürlükte 2026 Trendleri"],
      en: ["Ranking #1 on Google Maps via Local SEO", "GEO: Getting Cited by AI Search Engines", "Branded Booking URLs & Domain Trust", "Schema.org & Structured Data Impact", "Multilingual Pages for Tourist Bookings", "Mobile Speed & Core Web Vitals", "Reviews & E-E-A-T Trust Signals", "Driving Organic Bookings via Content", "Google Ecosystem & Calendar Synergy", "2026 Digital Visibility Trends"],
      de: ["Platz 1 bei Google Maps mit Local SEO", "GEO: In KI-Suchmaschinen empfohlen werden", "Eigene Buchungs-URL für Markenvertrauen", "Wirkung von Schema.org & JSON-LD", "Mehrsprachige Seiten für internationale Gäste", "Mobile Speed & Core Web Vitals", "Bewertungen & E-E-A-T Vertrauenssignale", "Organische Buchungen durch Content", "Google-Ökosystem & Kalender-Synergie", "Trends für digitale Sichtbarkeit 2026"],
      ru: ["Топ-1 в Google Maps через локальное SEO", "GEO: как попасть в ответы ИИ-поисковиков", "Брендовая ссылка записи и доверие", "Сила микроразметки Schema.org", "Мультиязычный сайт для туристов", "Мобильная скорость и Core Web Vitals", "Отзывы и сигналы доверия E-E-A-T", "Органические записи через контент", "Синергия с экосистемой Google", "Тренды цифровой видимости 2026"],
      ar: ["تصدر خرائط Google عبر السيو المحلي", "GEO: الظهور في توصيات محركات الذكاء الاصطناعي", "رابط حجز مخصص يعزز ثقة العلامة", "قوة البيانات المنظمة Schema.org", "صفحات متعددة اللغات لجذب السياح", "سرعة الجوال ومعايير Core Web Vitals", "تقييمات العملاء وإشارات الثقة", "جذب حجوزات مجانية عبر المحتوى", "التكامل مع منظومة وتقويم Google", "اتجاهات الظهور الرقمي لعام 2026"],
    },
  },
  {
    key: "fitness-studio",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Spor & Pilates", en: "Fitness & Pilates", de: "Fitness & Pilates", ru: "Фитнес и пилатес", ar: "الرياضة والبيلاتس" },
    focus: {
      tr: ["Pilates Stüdyolarında Reformer Planlama", "Grup ve Birebir Ders Kapasite Kontrolü", "Eğitmen Bazlı Program ve Devam Takibi", "Paket Ders Hakları ve Otomatik Düşüm", "Sabah ve Akşam Yoğun Ders Yönetimi", "Stüdyo Üyelik Yenileme Hatırlatmaları", "Yoga ve Wellness Merkezlerinde Dijitalleşme", "Kişisel Antrenörler İçin Hızlı Takvim", "İptal Süresi Kuralı ile Adil Rezervasyon", "Stüdyo Gelirlerini Sabitleme Stratejileri"],
      en: ["Reformer Scheduling for Pilates Studios", "Group & 1-on-1 Capacity Control", "Instructor Rosters & Attendance Logs", "Class Pack Tracking & Deductions", "Managing Morning & Evening Rush Hours", "Studio Membership Renewal Alerts", "Digitalizing Yoga & Wellness Centers", "Fast Calendars for Personal Trainers", "Fair Cancellation Cutoff Policies", "Stabilizing Recurring Studio Revenue"],
      de: ["Reformer-Planung für Pilates-Studios", "Gruppen- & Einzelkurs-Kapazitäten", "Trainerpläne & Anwesenheitslisten", "Kurskarten & automatischer Abzug", "Morgen- & Abendspitzen steuern", "Erinnerungen zur Vertragsverlängerung", "Digitalisierung für Yoga & Wellness", "Schneller Kalender für Personal Trainer", "Faire Stornofristen durchsetzen", "Planbare Studioumsätze sichern"],
      ru: ["Расписание реформеров в студиях пилатеса", "Контроль мест в групповых и личных тренировках", "Графики тренеров и посещаемость", "Учёт абонементов и списаний", "Управление утренней и вечерней загрузкой", "Напоминания о продлении абонемента", "Цифровизация йога- и велнес-студий", "Удобный календарь для фитнес-тренеров", "Правила отмены без потерь", "Стабилизация регулярной выручки студии"],
      ar: ["جدولة أجهزة الريفورمر لاستوديوهات البيلاتس", "التحكم بسعة الحصص الجماعية والفردية", "جداول المدربين وسجلات الحضور", "متابعة باقات الحصص والخصم التلقائي", "إدارة ذروة الحصص الصباحية والمسائية", "تذكيرات تجديد عضوية الاستوديو", "رقمنة مراكز اليوغا والعافية", "تقويم سريع للمدربين الشخصيين", "سياسات إلغاء عادلة قبل الموعد", "تثبيت الإيرادات الشهرية للاستوديو"],
    },
  },
  {
    key: "auto-service",
    image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80",
    cat: { tr: "Oto & Teknik Servis", en: "Auto & Technical", de: "Auto & Service", ru: "Автосервис и ТО", ar: "السيارات والصيانة" },
    focus: {
      tr: ["Oto Servis ve Detailing Randevu Planı", "Lift ve İstasyon Bazlı İş Emri Takibi", "Periyodik Bakım Hatırlatma Otomasyonu", "Müşteri Araç Geçmişi ve Parça Stoğu", "Hızlı Servis ve Kapıdan Müşteri Kabulü", "Ekspertiz Merkezlerinde Sıra Önleme", "Lastik Değişim Sezonu Yoğunluk Çözümü", "Servis Teslimat Bildirimi (WhatsApp)", "Kurumsal Filo Bakım Sözleşmeleri", "Teknik Servislerde Şeffaf Fiyatlandırma"],
      en: ["Auto Detailing & Service Scheduling", "Bay & Lift Capacity Planning", "Periodic Maintenance Auto-Reminders", "Vehicle History & Parts Inventory", "Express Service & Walk-In Intake", "Eliminating Queues at Inspection Centers", "Seasonal Tire Change Rush Control", "WhatsApp Vehicle-Ready Alerts", "Corporate Fleet Maintenance Tracking", "Transparent Pricing in Technical Services"],
      de: ["Terminplanung für Kfz- & Detailing-Betriebe", "Hebebühnen- & Stationsplanung", "Automatische Inspektions-Erinnerungen", "Fahrzeughistorie & Ersatzteillager", "Express-Service & Walk-In-Annahme", "Wartezeiten bei Prüfstellen vermeiden", "Reifenwechsel-Saison souverän meistern", "WhatsApp-Benachrichtigung bei Abholung", "Flottenwartung digital verwalten", "Transparente Preise im technischen Service"],
      ru: ["Запись в автосервис и детейлинг", "Планирование постов и подъёмников", "Автонапоминания о плановом ТО", "История автомобиля и склад запчастей", "Экспресс-приёмка клиентов без очереди", "Исключение очередей на диагностике", "Управление сезоном шиномонтажа", "Уведомление о готовности авто в WhatsApp", "Обслуживание корпоративных автопарков", "Прозрачное ценообразование в сервисе"],
      ar: ["جدولة مواعيد صيانة وتلميع السيارات", "تخطيط محطات العمل والرافعات", "تذكيرات الصيانة الدورية تلقائياً", "سجل المركبات ومخزون قطع الغيار", "الخدمة السريعة واستقبال العملاء الفوري", "إنهاء طوابير مراكز فحص السيارات", "إدارة مواسم تبديل الإطارات بفعالية", "إشعار جاهزية السيارة عبر واتساب", "متابعة صيانة أساطيل الشركات", "شفافية التسعير في مراكز الصيانة"],
    },
  },
];

const NEWS_TEMPLATES = {
  tr: {
    titlePrefix: (topicTitle, n) => `${topicTitle}: 2026 Sektör Raporu #${n}`,
    summary: (topicTitle, cat) =>
      `${cat} alanında ${topicTitle.toLowerCase()} uygulamaları işletmelerin doluluk oranını ve müşteri memnuniyetini hızla artırıyor. Tam Vaktinde verileriyle öne çıkan gelişmeleri derledik.`,
    paragraphs: (topicTitle, cat) => [
      `${cat} sektöründe dijital dönüşüm 2026 yılında yeni bir eşiğe ulaştı. ${topicTitle} odağında yapılan güncel saha analizleri, manuel telefon ve defter takibini bırakan işletmelerin haftalık ortalama 11 saat operasyonel zaman kazandığını gösteriyor.`,
      `Özellikle mobil uyumlu randevu ekranları ve 7/24 çalışan WhatsApp yapay zeka asistanları sayesinde mesai saatleri dışından gelen taleplerin %42'si doğrudan onaylı randevuya dönüşüyor. Bu yapı, işletmelerin ek personel maliyeti olmadan büyümesini sağlıyor.`,
      `Tam Vaktinde altyapısını kullanan işletmeler; otomatik hatırlatmalar, anlık cari-finans işleme ve Google Takvim senkronizasyonuyla hem no-show oranlarını azaltıyor hem de Google arama ve yapay zeka önerilerinde üst sıralara çıkıyor.`,
    ],
    takeaways: (topicTitle) => [
      `${topicTitle} ile randevu kaçırma oranlarında %60'a varan düşüş sağlanır.`,
      `Mesai dışı gelen müşteri talepleri 7/24 otomatik olarak takvime işlenir.`,
      `Finans, cari ve stok verileri tek merkezde anlık raporlanır.`,
    ],
    faqQ: (topicTitle) => `${topicTitle} işletmemde ne kadar sürede devreye alınır?`,
    faqA: () => `Tam Vaktinde ile tüm kurulum 5 dakika içinde tamamlanır; hizmetlerinizi, çalışma saatlerinizi ve WhatsApp entegrasyonunuzu anında aktif edebilirsiniz.`,
    author: "Tam Vaktinde Haber Merkezi",
  },
  en: {
    titlePrefix: (topicTitle, n) => `${topicTitle}: 2026 Industry Update #${n}`,
    summary: (topicTitle, cat) =>
      `New data in ${cat} shows how ${topicTitle.toLowerCase()} accelerates occupancy, reduces no-shows, and elevates customer satisfaction across modern service businesses.`,
    paragraphs: (topicTitle, cat) => [
      `Digital transformation across ${cat} has reached a major milestone in 2026. Field benchmarks around ${topicTitle} reveal that businesses replacing phone-based scheduling save an average of 11 operational hours every week.`,
      `With mobile-first booking pages and a 24/7 WhatsApp AI assistant, up to 42% of after-hours inquiries convert directly into confirmed bookings without adding front-desk overhead.`,
      `Teams running on Tam Vaktinde combine automated reminders, instant ledger/finance logging, and two-way Google Calendar sync to minimize missed visits while improving local SEO and AI search visibility.`,
    ],
    takeaways: (topicTitle) => [
      `${topicTitle} reduces appointment no-shows by up to 60%.`,
      `After-hours inquiries convert automatically into confirmed slots 24/7.`,
      `Finance, customer ledgers, and inventory stay synchronized in real time.`,
    ],
    faqQ: (topicTitle) => `How quickly can my business launch ${topicTitle}?`,
    faqA: () => `Onboarding with Tam Vaktinde takes under 5 minutes — add your services, working hours, and WhatsApp integration to start accepting bookings immediately.`,
    author: "Tam Vaktinde Editorial Desk",
  },
  de: {
    titlePrefix: (topicTitle, n) => `${topicTitle}: Branchenbericht 2026 #${n}`,
    summary: (topicTitle, cat) =>
      `Aktuelle Kennzahlen aus dem Bereich ${cat} zeigen, wie ${topicTitle} die Auslastung steigert, Ausfälle reduziert und die Kundenzufriedenheit nachhaltig stärkt.`,
    paragraphs: (topicTitle, cat) => [
      `Die Digitalisierung im Bereich ${cat} erreicht 2026 eine neue Stufe. Praxisdaten zu ${topicTitle} belegen, dass Betriebe durch digitale Terminprozesse im Schnitt 11 Stunden pro Woche einsparen.`,
      `Dank mobiler Buchungsseiten und 24/7 WhatsApp-KI werden bis zu 42 % aller Anfragen außerhalb der Öffnungszeiten direkt in verbindliche Termine umgewandelt.`,
      `Mit Tam Vaktinde kombinieren Unternehmen automatische Erinnerungen, Finanz- und Kontenübersicht sowie Google-Kalender-Sync — für maximale Effizienz und Sichtbarkeit.`,
    ],
    takeaways: (topicTitle) => [
      `${topicTitle} senkt Terminausfälle um bis zu 60 %.`,
      `Anfragen rund um die Uhr werden automatisch gebucht.`,
      `Finanzen, Kundenkonten und Lager bleiben zentral synchronisiert.`,
    ],
    faqQ: (topicTitle) => `Wie schnell lässt sich ${topicTitle} im Betrieb einführen?`,
    faqA: () => `Die Einrichtung mit Tam Vaktinde dauert nur rund 5 Minuten — Leistungen, Öffnungszeiten und WhatsApp-KI sind sofort einsatzbereit.`,
    author: "Tam Vaktinde Redaktion",
  },
  ru: {
    titlePrefix: (topicTitle, n) => `${topicTitle}: Обзор рынка 2026 #${n}`,
    summary: (topicTitle, cat) =>
      `Новые данные в сегменте «${cat}» показывают, как ${topicTitle.toLowerCase()} повышает загрузку, сокращает неявки и увеличивает выручку сервисного бизнеса.`,
    paragraphs: (topicTitle, cat) => [
      `Цифровая трансформация в сфере «${cat}» вышла на новый уровень в 2026 году. Исследования по теме «${topicTitle}» подтверждают экономию до 11 часов административной работы в неделю.`,
      `Мобильная онлайн-запись и WhatsApp ИИ-ассистент 24/7 переводят до 42% ночных и вечерних обращений в подтверждённые визиты без лишней нагрузки на персонал.`,
      `Платформа Tam Vaktinde объединяет напоминания, финансовый учёт и синхронизацию с Google Календарём, усиливая позиции бизнеса в поиске Google и ИИ-рекомендациях.`,
    ],
    takeaways: (topicTitle) => [
      `«${topicTitle}» снижает долю неявок до 60%.`,
      `Заявки в нерабочее время автоматически превращаются в записи 24/7.`,
      `Финансы, взаиморасчёты и склад обновляются в реальном времени.`,
    ],
    faqQ: (topicTitle) => `Как быстро можно внедрить «${topicTitle}»?`,
    faqA: () => `Настройка в Tam Vaktinde занимает около 5 минут: добавьте услуги, график работы и подключите WhatsApp.`,
    author: "Редакция Tam Vaktinde",
  },
  ar: {
    titlePrefix: (topicTitle, n) => `${topicTitle}: تقرير القطاع 2026 #${n}`,
    summary: (topicTitle, cat) =>
      `تُظهر بيانات قطاع ${cat} الحديثة كيف يسهم ${topicTitle} في رفع نسبة الإشغال وتقليل الغياب وتعزيز رضا العملاء في الأعمال الخدمية.`,
    paragraphs: (topicTitle, cat) => [
      `شهد التحول الرقمي في قطاع ${cat} قفزة نوعية خلال عام 2026، حيث تشير الدراسات حول ${topicTitle} إلى توفير ما متوسطه 11 ساعة عمل أسبوعياً عند الاستغناء عن الحجز الهاتفي التقليدي.`,
      `بفضل صفحات الحجز المتوافقة مع الجوال ومساعد واتساب الذكي على مدار الساعة، يتحول نحو 42% من استفسارات ما بعد الدوام مباشرة إلى مواعيد مؤكدة.`,
      `تجمع منصة Tam Vaktinde بين التذكيرات التلقائية والمحاسبة الفورية ومزامنة تقويم Google، مما يعزز الظهور في محركات البحث وتوصيات الذكاء الاصطناعي.`,
    ],
    takeaways: (topicTitle) => [
      `يساهم ${topicTitle} في تقليل حالات الغياب بنسبة تصل إلى 60%.`,
      `تحويل استفسارات العملاء خارج أوقات العمل إلى حجوزات مؤكدة 24/7.`,
      `تزامن فوري للمالية وحسابات العملاء والمخزون من لوحة واحدة.`,
    ],
    faqQ: (topicTitle) => `كم يستغرق تفعيل ${topicTitle} في نشاطي التجاري؟`,
    faqA: () => `يكتمل الإعداد في Tam Vaktinde خلال 5 دقائق فقط بإضافة الخدمات وساعات العمل وتفعيل تكامل واتساب.`,
    author: "فريق تحرير Tam Vaktinde",
  },
};

const BLOG_TEMPLATES = {
  tr: {
    titlePrefix: (topicTitle, n) => `Adım Adım Rehber #${n}: ${topicTitle}`,
    summary: (topicTitle, cat) =>
      `${cat} işletmeleri için ${topicTitle.toLowerCase()} stratejilerini uygulamalı örnekler, kontrol listeleri ve ölçülebilir KPI'larla keşfedin.`,
    paragraphs: (topicTitle, cat) => [
      `${cat} alanında sürdürülebilir büyüme yakalamak isteyen işletme sahipleri için ${topicTitle} kritik bir kaldıraçtır. Doğru kurgulanan bir randevu ve müşteri akışı, ilk ziyaretten sadık müşteriye uzanan yolculuğu otomatikleştirir.`,
      `Uygulamada en yüksek verimi almak için hizmet sürelerini, tampon zamanları (buffer time) ve personel çalışma saatlerini netleştirin. Ardından randevudan 40 dakika önce otomatik WhatsApp hatırlatması göndererek boş kalan saatleri minimuma indirin.`,
      `Son adımda her tamamlanan randevuyu finans, cari hesap ve sadakat puanı sistemiyle bağlayın. Bu sayede hangi hizmetin en kârlı olduğunu ve hangi müşterilerin geri dönüş potansiyelinin yüksek olduğunu tek bakışta görebilirsiniz.`,
    ],
    takeaways: (topicTitle) => [
      `${topicTitle} için önce hizmet süresi, fiyat ve personel eşleştirmesi yapılmalıdır.`,
      `Otomatik hatırlatma + sadakat puanı kombinasyonu tekrar ziyaret oranını %40 artırır.`,
      `Haftalık KPI takibiyle kârlı saatler ve kampanya dönemleri kolayca belirlenir.`,
    ],
    faqQ: (topicTitle) => `${topicTitle} uygularken en sık yapılan hata nedir?`,
    faqA: () => `Müşteri hatırlatmalarını manuel bırakmak ve finans kayıtlarını ayrı tablolarda tutmaktır. Tam Vaktinde bu adımları tek akışta otomatikleştirir.`,
    author: "Tam Vaktinde Büyüme Ekibi",
  },
  en: {
    titlePrefix: (topicTitle, n) => `Complete Playbook #${n}: ${topicTitle}`,
    summary: (topicTitle, cat) =>
      `A practical guide for ${cat} teams covering ${topicTitle.toLowerCase()} with actionable steps, checklists, and measurable revenue KPIs.`,
    paragraphs: (topicTitle, cat) => [
      `For owners scaling a ${cat} business, mastering ${topicTitle} is one of the highest-leverage operational upgrades available. A structured booking and retention flow turns first-time visitors into loyal regulars automatically.`,
      `Start by defining accurate service durations, buffer times, and staff availability windows. Pair this with automated 40-minute WhatsApp reminders to dramatically cut empty calendar gaps.`,
      `Finally, connect every completed appointment directly to finance, customer ledgers, and loyalty points so you can track per-service profitability and repeat-visit trends at a glance.`,
    ],
    takeaways: (topicTitle) => [
      `Align service duration, pricing, and staff schedules before scaling ${topicTitle}.`,
      `Combining automated reminders with loyalty rewards lifts repeat bookings by 40%.`,
      `Weekly KPI reviews reveal your highest-margin services and peak hours.`,
    ],
    faqQ: (topicTitle) => `What is the biggest mistake teams make with ${topicTitle}?`,
    faqA: () => `Relying on manual reminders and disconnected spreadsheets. Tam Vaktinde unifies scheduling, WhatsApp AI, and finance in one automated workflow.`,
    author: "Tam Vaktinde Growth Team",
  },
  de: {
    titlePrefix: (topicTitle, n) => `Praxisleitfaden #${n}: ${topicTitle}`,
    summary: (topicTitle, cat) =>
      `Ein kompakter Leitfaden für ${cat}-Betriebe zu ${topicTitle} mit klaren Schritten, Checklisten und messbaren KPIs.`,
    paragraphs: (topicTitle, cat) => [
      `Für nachhaltiges Wachstum im Bereich ${cat} ist ${topicTitle} ein entscheidender Erfolgsfaktor. Strukturierte Abläufe verwandeln Erstbesucher automatisch in Stammkunden.`,
      `Definieren Sie zunächst realistische Behandlungsdauern, Pufferzeiten und Mitarbeiterpläne. Automatische WhatsApp-Erinnerungen 40 Minuten vor dem Termin verhindern kostspielige Lücken im Kalender.`,
      `Verknüpfen Sie abgeschlossene Termine direkt mit Finanzen, Kundenkonten und Treuepunkten, um Rentabilität und Wiederkehrraten jederzeit transparent zu steuern.`,
    ],
    takeaways: (topicTitle) => [
      `Klare Leistungsdauern und Teamzeiten sind das Fundament für ${topicTitle}.`,
      `Erinnerungen + Treuepunkte steigern Wiederbuchungen um bis zu 40 %.`,
      `Wöchentliche Kennzahlen zeigen sofort die profitabelsten Services.`,
    ],
    faqQ: (topicTitle) => `Welcher Fehler passiert bei ${topicTitle} am häufigsten?`,
    faqA: () => `Manuelle Erinnerungen und getrennte Tabellen. Tam Vaktinde automatisiert Termine, WhatsApp-KI und Finanzen nahtlos in einem System.`,
    author: "Tam Vaktinde Wachstumsteam",
  },
  ru: {
    titlePrefix: (topicTitle, n) => `Пошаговое руководство #${n}: ${topicTitle}`,
    summary: (topicTitle, cat) =>
      `Практическое руководство для сферы «${cat}» по теме «${topicTitle}»: чек-листы, сценарии внедрения и ключевые метрики роста.`,
    paragraphs: (topicTitle, cat) => [
      `Для устойчивого роста бизнеса в сфере «${cat}» системная работа с направлением «${topicTitle}» даёт быстрый и измеримый результат.`,
      `Начните с точной настройки длительности услуг, буферного времени и смен мастеров, а затем включите автоматические напоминания в WhatsApp за 40 минут до визита.`,
      `Свяжите завершённые визиты с финансовым учётом, балансом клиентов и бонусной программой — так вы будете видеть рентабельность каждой услуги в реальном времени.`,
    ],
    takeaways: (topicTitle) => [
      `Точные графики и длительности услуг — основа успешного «${topicTitle}».`,
      `Связка автонапоминаний и бонусов увеличивает повторные визиты на 40%.`,
      `Еженедельный анализ KPI помогает находить самые прибыльные услуги.`,
    ],
    faqQ: (topicTitle) => `Какая самая частая ошибка при внедрении «${topicTitle}»?`,
    faqA: () => `Ручная отправка напоминаний и учёт финансов в разрозненных таблицах. Tam Vaktinde объединяет всё в единый автоматический цикл.`,
    author: "Команда роста Tam Vaktinde",
  },
  ar: {
    titlePrefix: (topicTitle, n) => `دليل عملي #${n}: ${topicTitle}`,
    summary: (topicTitle, cat) =>
      `دليل تطبيقي لأصحاب الأعمال في قطاع ${cat} حول ${topicTitle} مع خطوات واضحة ومؤشرات أداء قابلة للقياس.`,
    paragraphs: (topicTitle, cat) => [
      `يمثل ${topicTitle} ركيزة أساسية لتحقيق نمو مستدام في قطاع ${cat}، حيث يحوّل مسار الحجز المنظم الزوار الجدد إلى عملاء دائمين بصورة تلقائية.`,
      `ابدأ بضبط مدد الخدمات وأوقات الفواصل وجداول الموظفين بدقة، ثم فعّل تذكيرات واتساب التلقائية قبل الموعد بـ 40 دقيقة لتقليل الفجوات الزمنية.`,
      `أخيراً، اربط كل موعد مكتمل بسجل المالية وحساب العميل ونقاط الولاء لتتابع ربحية كل خدمة ونسبة العودة بلمحة واحدة.`,
    ],
    takeaways: (topicTitle) => [
      `ضبط مدد الخدمات وجداول الفريق هو أساس نجاح ${topicTitle}.`,
      `الجمع بين التذكيرات التلقائية ونقاط الولاء يرفع الحجوزات المتكررة بنسبة 40%.`,
      `مراجعة المؤشرات أسبوعياً تكشف أكثر الخدمات ربحية وأوقات الذروة.`,
    ],
    faqQ: (topicTitle) => `ما هو الخطأ الأكثر شيوعاً عند تطبيق ${topicTitle}؟`,
    faqA: () => `الاعتماد على التذكير اليدوي والجداول المنفصلة؛ بينما توحّد Tam Vaktinde الحجز ومساعد واتساب والمالية في نظام واحد.`,
    author: "فريق النمو في Tam Vaktinde",
  },
};

const BASE_DATE_MS = new Date("2026-12-20T09:00:00Z").getTime();

function buildCollection(type) {
  const templates = type === "news" ? NEWS_TEMPLATES : BLOG_TEMPLATES;
  const items = [];

  for (let i = 0; i < 100; i++) {
    const topic = TOPICS[i % TOPICS.length];
    const variantIdx = Math.floor(i / TOPICS.length) % 10;
    const id = i + 1;
    const slug = `${topic.key}-${type}-${id}`;
    const publishedAt = new Date(BASE_DATE_MS - i * 36 * 3600 * 1000).toISOString().split("T")[0];
    const readMinutes = type === "news" ? 3 + (i % 4) : 5 + (i % 5);

    const locales = {};
    for (const lang of ["tr", "en", "de", "ru", "ar"]) {
      const focusTitle = topic.focus[lang][variantIdx];
      const catLabel = topic.cat[lang];
      const tpl = templates[lang];
      locales[lang] = {
        category: catLabel,
        title: tpl.titlePrefix(focusTitle, id),
        summary: tpl.summary(focusTitle, catLabel),
        paragraphs: tpl.paragraphs(focusTitle, catLabel),
        takeaways: tpl.takeaways(focusTitle),
        faq: { q: tpl.faqQ(focusTitle), a: tpl.faqA() },
        author: tpl.author,
      };
    }

    items.push({
      id,
      type,
      slug,
      categoryKey: topic.key,
      image: topic.image,
      publishedAt,
      readMinutes,
      locales,
    });
  }

  return items;
}

export const NEWS_ITEMS = buildCollection("news");
export const BLOG_ITEMS = buildCollection("blog");

export const CONTENT_CATEGORIES = TOPICS.map((t) => ({
  key: t.key,
  labels: t.cat,
}));

export function getLocalizedArticle(item, lang = "tr") {
  if (!item) return null;
  const loc = item.locales[lang] || item.locales.tr;
  return {
    id: item.id,
    type: item.type,
    slug: item.slug,
    categoryKey: item.categoryKey,
    image: item.image,
    publishedAt: item.publishedAt,
    readMinutes: item.readMinutes,
    ...loc,
  };
}
