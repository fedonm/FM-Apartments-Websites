import type { Language } from '../types';

export interface TranslationDictionary {
  brand: string;
  brandFull: string;
  pageTitle: string;
  nav: {
    residenceMenuLabel: string;
    toggleTheme: string;
    lightMode: string;
    darkMode: string;
    openMenu: string;
    closeMenu: string;
    inquire: string;
    scrollToTop: string;
  };
  hero: {
    kicker: string;
    headline: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  tabs: {
    overview: string;
    gallery: string;
    amenities: string;
    location: string;
    inquire: string;
  };
  property: {
    apartment: string;
    maisonette: string;
    size: string;
    outdoorTotal: string;
    plot: string;
    level: string;
    bedrooms: string;
    bathrooms: string;
    bathShort: string;
    bathShortPlural: string;
    capacity: string;
    upTo: string;
    sqmUnit: string;
    spitogatosListing: string;
    highlightsTitle: string;
    renovationsTitle: string;
    videoSoon: string;
    openGallery: string;
    selectProperty: string;
    selectPropertyHint: string;
    switchLabel: string;
    galleryFilters: {
      all: string;
      living: string;
      bedrooms: string;
      balcony: string;
      exterior: string;
    };
    galleryEmptyCategory: string;
    galleryShowAll: string;
    galleryFutureNote: string;
    mapTitle: string;
    openMap: string;
    distancesTitle: string;
    tipsTitle: string;
    directBookingTitle: string;
    directBookingNote: string;
  };
  region: {
    kicker: string;
    title: string;
    lead: string;
    points: [
      { title: string; text: string },
      { title: string; text: string },
      { title: string; text: string },
    ];
  };
  faq: {
    kicker: string;
    title: string;
    lead: string;
  };
  inquiry: {
    kicker: string;
    title: string;
    lead: string;
    propertyLabel: string;
    checkInLabel: string;
    checkOutLabel: string;
    datesHint: string;
    guestsLabel: string;
    guestOption: string;
    guestOptionSingle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    turnstileDev: string;
    turnstileRequired: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    sendAnother: string;
    errorGeneric: string;
    errorRateLimit: string;
    errorValidation: string;
    validation: {
      property: string;
      name: string;
      email: string;
      phone: string;
      message: string;
      dates: string;
    };
    ownerBoxTitle: string;
    ownerBoxBody: string;
  };
  lightbox: {
    close: string;
    prev: string;
    next: string;
    of: string;
  };
  footer: {
    copyright: string;
    location: string;
    domain: string;
    properties: string;
    locationLink: string;
    faq: string;
    inquire: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    brand: 'Mesthanefs Residences',
    brandFull: 'Mesthanefs Halkidiki Residences',
    pageTitle: 'Mesthanefs Halkidiki Residences | Hanioti Vacation Rentals',
    nav: {
      residenceMenuLabel: 'Residences',
      toggleTheme: 'Toggle night mode',
      lightMode: 'Light',
      darkMode: 'Night',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      inquire: 'Inquire',
      scrollToTop: 'Back to top',
    },
    hero: {
      kicker: 'Hanioti, Halkidiki · Greece',
      headline: 'Coastal Greek residences for unhurried summer stays',
      lead: 'Three thoughtfully renovated seafront apartments and a garden maisonette along the calm Aegean shores of Hanioti—available exclusively through direct owner inquiry.',
      ctaPrimary: 'Explore Residence',
      ctaSecondary: 'Send Inquiry',
    },
    tabs: {
      overview: 'Overview',
      gallery: 'Gallery',
      amenities: 'Amenities',
      location: 'Location',
      inquire: 'Inquire & Stay',
    },
    property: {
      apartment: 'Apartment',
      maisonette: 'Maisonette',
      size: 'Interior',
      outdoorTotal: 'incl. patio',
      plot: 'plot',
      level: 'Level',
      bedrooms: 'Bedrooms',
      bathrooms: 'Bathrooms',
      bathShort: 'bath',
      bathShortPlural: 'baths',
      capacity: 'Guests',
      upTo: 'Up to',
      sqmUnit: 'sq.m.',
      spitogatosListing: 'Spitogatos Listing',
      highlightsTitle: 'Residence Highlights',
      renovationsTitle: 'Recent Updates',
      videoSoon: 'Future Video Slot',
      openGallery: 'Open Gallery',
      selectProperty: 'Inquire About This Residence',
      selectPropertyHint: 'Ask directly for current availability, preferred months, and stay terms.',
      switchLabel: 'Residence',
      galleryFilters: {
        all: 'All Photos',
        living: 'Living & Kitchen',
        bedrooms: 'Bedrooms',
        balcony: 'Balcony & View',
        exterior: 'Exterior',
      },
      galleryEmptyCategory: 'No photos tagged in this category yet.',
      galleryShowAll: 'View all photos',
      galleryFutureNote: 'Additional photos placed in public/images/{slug}/ optimize automatically to WebP.',
      mapTitle: 'Hanioti Neighborhood Map',
      openMap: 'Open larger map',
      distancesTitle: 'Key Distances',
      tipsTitle: 'Around the Neighborhood',
      directBookingTitle: 'Direct Owner Stay Inquiry',
      directBookingNote: 'No static rates or automated calendar are published online. Write directly with your preferred dates for current availability and terms.',
    },
    region: {
      kicker: 'The Coastline',
      title: 'Quiet Living in Hanioti',
      lead: 'Set along the sheltered eastern coast of Hanioti facing the calm Toroneos Gulf, our three residences combine garden tranquility with effortless access to beaches, village dining, and Thessaloniki Airport (SKG).',
      points: [
        {
          title: 'Sheltered Aegean Waters',
          text: 'Morning swims directly off the shoreline with clear, shallow waters suited to families and relaxed summer days.',
        },
        {
          title: 'Walkable Village Life',
          text: 'Bakeries, seaside tavernas, pharmacies, and evening promenades within minutes of each residence.',
        },
        {
          title: 'Easy Airport Access',
          text: 'Approximately 70–75 minutes by car from Thessaloniki International Airport (SKG) along a direct coastal route.',
        },
      ],
    },
    faq: {
      kicker: 'Before You Write',
      title: 'Frequently Asked Questions & House Rules',
      lead: 'Essential details on seasonal stays, direct booking steps, arrival coordination, and quiet community guidelines in Hanioti.',
    },
    inquiry: {
      kicker: 'Direct Contact',
      title: 'Inquire About a Stay',
      lead: 'Every inquiry goes straight to the owner. Your active residence is already selected below—feel free to switch to another residence at any time.',
      propertyLabel: 'Selected Residence',
      checkInLabel: 'Preferred Check-in / Start',
      checkOutLabel: 'Preferred Check-out / End',
      datesHint: 'Choose approximate dates or describe flexible months in your message.',
      guestsLabel: 'Number of Guests',
      guestOption: 'guests',
      guestOptionSingle: 'guest',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Maria Papadopoulou',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'Phone / WhatsApp / Viber (optional)',
      phonePlaceholder: '+30 69... or international format',
      messageLabel: 'Message & Questions',
      messagePlaceholder: 'Share your preferred month(s), flexible arrival window, or any questions about the residence...',
      turnstileDev: 'Protected against automated spam.',
      turnstileRequired: 'Please complete the security check before submitting.',
      submit: 'Send Direct Inquiry',
      submitting: 'Sending Inquiry...',
      successTitle: 'Inquiry received',
      successBody: 'Thank you for writing to Mesthanefs Halkidiki Residences. Your message has been sent directly to the owner, who will reply to your email shortly.',
      sendAnother: 'Send another inquiry',
      errorGeneric: 'We could not send your inquiry right now. Please try again in a moment.',
      errorRateLimit: 'Too many inquiries were sent from this network recently. Please wait 15 minutes and try again.',
      errorValidation: 'Please review the highlighted fields and try again.',
      validation: {
        property: 'Please select a residence.',
        name: 'Please enter your full name (at least 2 characters).',
        email: 'Please enter a valid email address.',
        phone: 'Please enter a valid phone, WhatsApp, or Viber number.',
        message: 'Please include a short message (at least 10 characters).',
        dates: 'Check-out date should be after the check-in date.',
      },
      ownerBoxTitle: 'Direct Owner Response',
      ownerBoxBody: 'No intermediaries, no booking platform commissions, and no automated replies—every inquiry is answered personally regarding availability and seasonal terms.',
    },
    lightbox: {
      close: 'Close lightbox',
      prev: 'Previous photo',
      next: 'Next photo',
      of: 'of',
    },
    footer: {
      copyright: 'Mesthanefs Halkidiki Residences. All rights reserved.',
      location: 'Hanioti, Halkidiki, Greece',
      domain: 'apartments.mesthanefs.gr',
      properties: 'Residence',
      locationLink: 'Hanioti',
      faq: 'FAQ',
      inquire: 'Inquire',
    },
  },
  el: {
    brand: 'Mesthanefs Residences',
    brandFull: 'Mesthanefs Halkidiki Residences',
    pageTitle: 'Mesthanefs Halkidiki Residences | Διαμονή στη Χανιώτη',
    nav: {
      residenceMenuLabel: 'Κατοικίες',
      toggleTheme: 'Εναλλαγή νυχτερινής λειτουργίας',
      lightMode: 'Φως',
      darkMode: 'Νύχτα',
      openMenu: 'Άνοιγμα μενού',
      closeMenu: 'Κλείσιμο μενού',
      inquire: 'Επικοινωνία',
      scrollToTop: 'Επιστροφή στην κορυφή',
    },
    hero: {
      kicker: 'Χανιώτη, Χαλκιδική · Ελλάδα',
      headline: 'Παραθαλάσσιες κατοικίες για ήρεμες καλοκαιρινές διαμονές',
      lead: 'Δύο προσεγμένα ανακαινισμένα διαμερίσματα μπροστά στη θάλασσα και μία διώροφη μεζονέτα με κήπο στη Χανιώτη—διαθέσιμα αποκλειστικά μέσω άμεσης επικοινωνίας με τον ιδιοκτήτη.',
      ctaPrimary: 'Δείτε την Κατοικία',
      ctaSecondary: 'Αποστολή Αιτήματος',
    },
    tabs: {
      overview: 'Επισκόπηση',
      gallery: 'Φωτογραφίες',
      amenities: 'Παροχές',
      location: 'Τοποθεσία',
      inquire: 'Αίτημα & Διαμονή',
    },
    property: {
      apartment: 'Διαμέρισμα',
      maisonette: 'Μεζονέτα',
      size: 'Εσωτερικοί χώροι',
      outdoorTotal: 'με αυλή',
      plot: 'οικόπεδο',
      level: 'Επίπεδο',
      bedrooms: 'Υπνοδωμάτια',
      bathrooms: 'Μπάνια',
      bathShort: 'μπάνιο',
      bathShortPlural: 'μπάνια',
      capacity: 'Επισκέπτες',
      upTo: 'Έως',
      sqmUnit: 'τ.μ.',
      spitogatosListing: 'Αγγελία Spitogatos',
      highlightsTitle: 'Κύρια Χαρακτηριστικά',
      renovationsTitle: 'Πρόσφατες Ανακαινίσεις',
      videoSoon: 'Θέση για Βίντεο',
      openGallery: 'Άνοιγμα Συλλογής',
      selectProperty: 'Ερώτηση για αυτή την Κατοικία',
      selectPropertyHint: 'Ζητήστε απευθείας διαθεσιμότητα, επιθυμητούς μήνες και όρους διαμονής.',
      switchLabel: 'Κατοικία',
      galleryFilters: {
        all: 'Όλες',
        living: 'Σαλόνι & Κουζίνα',
        bedrooms: 'Υπνοδωμάτια',
        balcony: 'Μπαλκόνι & Θέα',
        exterior: 'Εξωτερικός Χώρος',
      },
      galleryEmptyCategory: 'Δεν υπάρχουν ακόμη φωτογραφίες σε αυτή την κατηγορία.',
      galleryShowAll: 'Προβολή όλων',
      galleryFutureNote: 'Νέες φωτογραφίες στον φάκελο public/images/{slug}/ βελτιστοποιούνται αυτόματα σε WebP.',
      mapTitle: 'Χάρτης Περιοχής Χανιώτης',
      openMap: 'Άνοιγμα μεγαλύτερου χάρτη',
      distancesTitle: 'Βασικές Αποστάσεις',
      tipsTitle: 'Στη Γειτονιά',
      directBookingTitle: 'Άμεσο Αίτημα Διαμονής',
      directBookingNote: 'Δεν δημοσιεύονται στατικές τιμές ή ημερολόγιο. Στείλτε απευθείας τις ημερομηνίες σας για τρέχουσα διαθεσιμότητα και όρους.',
    },
    region: {
      kicker: 'Η Ακτογραμμή',
      title: 'Ήρεμη Ζωή στη Χανιώτη',
      lead: 'Στην απάνεμη ανατολική ακτή της Χανιώτης με θέα στον Τορωναίο κόλπο, οι τρεις κατοικίες μας συνδυάζουν ηρεμία, πλούσια βλάστηση και άνετη πρόσβαση σε παραλίες, ταβέρνες και το Αεροδρόμιο Θεσσαλονίκης (SKG).',
      points: [
        {
          title: 'Ήρεμα Νερά Τορωναίου',
          text: 'Πρωινό κολύμπι μπροστά στη θάλασσα με καθαρά ρηχά νερά ιδανικά για οικογένειες και ξέγνοιαστες ημέρες.',
        },
        {
          title: 'Κοντά στη Ζωή του Χωριού',
          text: 'Φούρνοι, παραθαλάσσιες ταβέρνες, φαρμακεία και βραδινός περίπατος λίγα λεπτά από κάθε κατοικία.',
        },
        {
          title: 'Εύκολη Πρόσβαση από SKG',
          text: 'Περίπου 70–75 λεπτά οδήγηση από το Αεροδρόμιο Μακεδονία (SKG) μέσω άνετης παραθαλάσσιας διαδρομής.',
        },
      ],
    },
    faq: {
      kicker: 'Χρήσιμες Πληροφορίες',
      title: 'Συχνές Ερωτήσεις & Κανόνες Φιλοξενίας',
      lead: 'Βασικές διευκρινίσεις για τις μηνιαίες και εποχικές διαμονές, τη διαδικασία αιτήματος, την άφιξη και τους κανόνες στα συγκροτήματά μας στη Χανιώτη.',
    },
    inquiry: {
      kicker: 'Άμεση Επικοινωνία',
      title: 'Αίτημα Διαθεσιμότητας',
      lead: 'Κάθε μήνυμα φτάνει απευθείας στον ιδιοκτήτη. Η κατοικία που βλέπετε είναι ήδη επιλεγμένη παρακάτω—μπορείτε να την αλλάξετε όποτε θέλετε.',
      propertyLabel: 'Επιλεγμένη Κατοικία',
      checkInLabel: 'Ενδεικτική Άφιξη / Έναρξη',
      checkOutLabel: 'Ενδεικτική Αναχώρηση / Λήξη',
      datesHint: 'Επιλέξτε ενδεικτικές ημερομηνίες ή αναφέρετε ευέλικτους μήνες στο μήνυμά σας.',
      guestsLabel: 'Αριθμός Επισκεπτών',
      guestOption: 'επισκέπτες',
      guestOptionSingle: 'επισκέπτης',
      nameLabel: 'Ονοματεπώνυμο',
      namePlaceholder: 'π.χ. Μαρία Παπαδοπούλου',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'Τηλέφωνο / WhatsApp / Viber (προαιρετικό)',
      phonePlaceholder: '+30 69... ή διεθνής μορφή',
      messageLabel: 'Μήνυμα & Ερωτήσεις',
      messagePlaceholder: 'Αναφέρετε τον επιθυμητό μήνα ή περίοδο, τυχόν ευελιξία στις ημερομηνίες ή όποια απορία έχετε...',
      turnstileDev: 'Προστασία από ανεπιθύμητα μηνύματα.',
      turnstileRequired: 'Παρακαλούμε ολοκληρώστε τον έλεγχο ασφαλείας πριν την αποστολή.',
      submit: 'Αποστολή Αιτήματος',
      submitting: 'Αποστολή...',
      successTitle: 'Το αίτημα καταχωρήθηκε',
      successBody: 'Ευχαριστούμε που επικοινωνήσατε με το Mesthanefs Halkidiki Residences. Το μήνυμά σας στάλθηκε απευθείας στον ιδιοκτήτη, ο οποίος θα σας απαντήσει σύντομα.',
      sendAnother: 'Αποστολή νέου αιτήματος',
      errorGeneric: 'Δεν ήταν δυνατή η αποστολή αυτή τη στιγμή. Παρακαλούμε δοκιμάστε ξανά σε λίγο.',
      errorRateLimit: 'Έχουν σταλεί πολλά αιτήματα πρόσφατα από το δίκτυό σας. Παρακαλούμε περιμένετε 15 λεπτά και δοκιμάστε ξανά.',
      errorValidation: 'Παρακαλούμε ελέγξτε τα επισημασμένα πεδία και δοκιμάστε ξανά.',
      validation: {
        property: 'Παρακαλούμε επιλέξτε κατοικία.',
        name: 'Παρακαλούμε εισάγετε το ονοματεπώνυμό σας (τουλάχιστον 2 χαρακτήρες).',
        email: 'Παρακαλούμε εισάγετε έγκυρη διεύθυνση email.',
        phone: 'Παρακαλούμε εισάγετε έγκυρο τηλέφωνο, WhatsApp ή Viber.',
        message: 'Παρακαλούμε γράψτε ένα σύντομο μήνυμα (τουλάχιστον 10 χαρακτήρες).',
        dates: 'Η ημερομηνία αναχώρησης πρέπει να είναι μεταγενέστερη της άφιξης.',
      },
      ownerBoxTitle: 'Απευθείας Απάντηση Ιδιοκτήτη',
      ownerBoxBody: 'Χωρίς μεσάζοντες και χωρίς προμήθειες πλατφόρμας—κάθε μήνυμα απαντάται προσωπικά σχετικά με τη διαθεσιμότητα και τους όρους της σεζόν.',
    },
    lightbox: {
      close: 'Κλείσιμο',
      prev: 'Προηγούμενη φωτογραφία',
      next: 'Επόμενη φωτογραφία',
      of: 'από',
    },
    footer: {
      copyright: 'Mesthanefs Halkidiki Residences. Με επιφύλαξη παντός δικαιώματος.',
      location: 'Χανιώτη, Χαλκιδική, Ελλάδα',
      domain: 'apartments.mesthanefs.gr',
      properties: 'Κατοικία',
      locationLink: 'Χανιώτη',
      faq: 'Συχνές Ερωτήσεις',
      inquire: 'Επικοινωνία',
    },
  },
  ru: {
    brand: 'Mesthanefs Residences',
    brandFull: 'Mesthanefs Halkidiki Residences',
    pageTitle: 'Mesthanefs Halkidiki Residences | Аренда в Ханьоти',
    nav: {
      residenceMenuLabel: 'Резиденции',
      toggleTheme: 'Переключить ночной режим',
      lightMode: 'День',
      darkMode: 'Ночь',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
      inquire: 'Запрос',
      scrollToTop: 'Наверх',
    },
    hero: {
      kicker: 'Ханьоти, Халкидики · Греция',
      headline: 'Прибрежные резиденции в Греции для спокойного летнего отдыха',
      lead: 'Два обновленных апартамента на первой линии моря и двухуровневый мезонет с садом в Ханьоти — напрямую от владельца по индивидуальному запросу.',
      ctaPrimary: 'Смотреть резиденцию',
      ctaSecondary: 'Отправить запрос',
    },
    tabs: {
      overview: 'Обзор',
      gallery: 'Галерея',
      amenities: 'Удобства',
      location: 'Расположение',
      inquire: 'Запрос и условия',
    },
    property: {
      apartment: 'Апартаменты',
      maisonette: 'Мезонет',
      size: 'Площадь',
      outdoorTotal: 'с террасой',
      plot: 'участок',
      level: 'Этаж / уровни',
      bedrooms: 'Спальни',
      bathrooms: 'Ванные',
      bathShort: 'ванная',
      bathShortPlural: 'ванные',
      capacity: 'Гости',
      upTo: 'До',
      sqmUnit: 'кв.м',
      spitogatosListing: 'Объявление Spitogatos',
      highlightsTitle: 'Ключевые особенности',
      renovationsTitle: 'Недавние обновления',
      videoSoon: 'Место для видео',
      openGallery: 'Открыть галерею',
      selectProperty: 'Запросить эту резиденцию',
      selectPropertyHint: 'Уточните актуальную доступность, желаемые месяцы и условия проживания.',
      switchLabel: 'Резиденция',
      galleryFilters: {
        all: 'Все фото',
        living: 'Гостиная и кухня',
        bedrooms: 'Спальни',
        balcony: 'Балкон и вид',
        exterior: 'Экстерьер',
      },
      galleryEmptyCategory: 'В этой категории пока нет фотографий.',
      galleryShowAll: 'Показать все фото',
      galleryFutureNote: 'Новые фотографии в папке public/images/{slug}/ автоматически сжимаются в WebP.',
      mapTitle: 'Карта района Ханьоти',
      openMap: 'Открыть большую карту',
      distancesTitle: 'Основные расстояния',
      tipsTitle: 'Рядом с резиденцией',
      directBookingTitle: 'Прямой запрос владельцу',
      directBookingNote: 'Фиксированные цены и онлайн-календарь не публикуются. Напишите нам желаемые даты, чтобы узнать актуальную доступность и условия.',
    },
    region: {
      kicker: 'Побережье',
      title: 'Спокойный отдых в Ханьоти',
      lead: 'На защищенном восточном побережье Ханьоти с видом на спокойный залив Торонеос наши три резиденции сочетают уединение среди зелени с легким доступом к пляжам, тавернам и аэропорту Салоник (SKG).',
      points: [
        {
          title: 'Спокойное Эгейское море',
          text: 'Утреннее плавание прямо у берега в чистой и неглубокой воде, идеально подходящей для семейного отдыха.',
        },
        {
          title: 'Инфраструктура в пешей доступности',
          text: 'Пекарни, приморские таверны, аптеки и вечерняя набережная находятся в нескольких минутах ходьбы.',
        },
        {
          title: 'Удобная дорога из аэропорта SKG',
          text: 'Около 70–75 минут на автомобиле от международного аэропорта Салоник (SKG).',
        },
      ],
    },
    faq: {
      kicker: 'Перед обращением',
      title: 'Частые вопросы и правила проживания',
      lead: 'Основная информация о помесячной и сезонной аренде, порядке бронирования, заселении и правилах тишины в Ханьоти.',
    },
    inquiry: {
      kicker: 'Прямая связь',
      title: 'Запросить доступность',
      lead: 'Каждое сообщение поступает напрямую владельцу. Выбранная вами резиденция уже указана ниже — при желании вы можете выбрать другую.',
      propertyLabel: 'Выбранная резиденция',
      checkInLabel: 'Желаемый заезд / начало',
      checkOutLabel: 'Желаемый выезд / окончание',
      datesHint: 'Укажите примерные даты или опишите гибкие месяцы в сообщении.',
      guestsLabel: 'Количество гостей',
      guestOption: 'гостей',
      guestOptionSingle: 'гость',
      nameLabel: 'Имя и фамилия',
      namePlaceholder: 'например, Мария Иванова',
      emailLabel: 'Электронная почта',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'Телефон / WhatsApp / Viber (необязательно)',
      phonePlaceholder: '+30 69... или международный формат',
      messageLabel: 'Сообщение и вопросы',
      messagePlaceholder: 'Укажите желаемый месяц или период, гибкость по датам и любые вопросы о резиденции...',
      turnstileDev: 'Защита от автоматического спама.',
      turnstileRequired: 'Пожалуйста, пройдите проверку безопасности перед отправкой.',
      submit: 'Отправить запрос',
      submitting: 'Отправка...',
      successTitle: 'Запрос отправлен',
      successBody: 'Спасибо за обращение в Mesthanefs Halkidiki Residences. Ваше сообщение передано напрямую владельцу, который скоро ответит вам на почту.',
      sendAnother: 'Отправить еще один запрос',
      errorGeneric: 'Не удалось отправить запрос прямо сейчас. Пожалуйста, попробуйте чуть позже.',
      errorRateLimit: 'С вашей сети недавно отправлено слишком много запросов. Подождите 15 минут и повторите попытку.',
      errorValidation: 'Пожалуйста, проверьте выделенные поля и попробуйте снова.',
      validation: {
        property: 'Пожалуйста, выберите резиденцию.',
        name: 'Введите имя и фамилию (минимум 2 символа).',
        email: 'Введите корректный адрес электронной почты.',
        phone: 'Введите корректный номер телефона, WhatsApp или Viber.',
        message: 'Напишите короткое сообщение (минимум 10 символов).',
        dates: 'Дата выезда должна быть позже даты заезда.',
      },
      ownerBoxTitle: 'Личный ответ владельца',
      ownerBoxBody: 'Без посредников, комиссий платформ и шаблонных ответов — на каждый запрос владелец отвечает лично.',
    },
    lightbox: {
      close: 'Закрыть',
      prev: 'Предыдущее фото',
      next: 'Следующее фото',
      of: 'из',
    },
    footer: {
      copyright: 'Mesthanefs Halkidiki Residences. Все права защищены.',
      location: 'Ханьоти, Халкидики, Греция',
      domain: 'apartments.mesthanefs.gr',
      properties: 'Резиденция',
      locationLink: 'Ханьоти',
      faq: 'Вопросы',
      inquire: 'Запрос',
    },
  },
  sr: {
    brand: 'Mesthanefs Residences',
    brandFull: 'Mesthanefs Halkidiki Residences',
    pageTitle: 'Mesthanefs Halkidiki Residences | Smeštaj u Haniotiju',
    nav: {
      residenceMenuLabel: 'Rezidencije',
      toggleTheme: 'Uključi/isključi noćni režim',
      lightMode: 'Dan',
      darkMode: 'Noć',
      openMenu: 'Otvori meni',
      closeMenu: 'Zatvori meni',
      inquire: 'Upit',
      scrollToTop: 'Nazad na vrh',
    },
    hero: {
      kicker: 'Ханиоти, Халкидики · Грчка',
      headline: 'Приморске резиденције у Грчкој за миран летњи одмор',
      lead: 'Два пажљиво реновирана апартмана на самој обали и двоспратна мезонета са баштом у Ханиотију — доступни искључиво путем директног упита власнику.',
      ctaPrimary: 'Погледајте резиденцију',
      ctaSecondary: 'Пошаљите упит',
    },
    tabs: {
      overview: 'Преглед',
      gallery: 'Галерија',
      amenities: 'Садржаји',
      location: 'Локација',
      inquire: 'Упит и боравак',
    },
    property: {
      apartment: 'Апартман',
      maisonette: 'Мезонета',
      size: 'Површина',
      outdoorTotal: 'са двориштем',
      plot: 'плац',
      level: 'Спрат / ниво',
      bedrooms: 'Спаваће собе',
      bathrooms: 'Купатила',
      bathShort: 'купатило',
      bathShortPlural: 'купатила',
      capacity: 'Гости',
      upTo: 'До',
      sqmUnit: 'm²',
      spitogatosListing: 'Оглас Spitogatos',
      highlightsTitle: 'Главне предности',
      renovationsTitle: 'Недавне реновације',
      videoSoon: 'Место за видео',
      openGallery: 'Отвори галерију',
      selectProperty: 'Пошаљите упит за ову кућу',
      selectPropertyHint: 'Питајте директно за тренутну доступност, жељене месеце и услове боравка.',
      switchLabel: 'Резиденција',
      galleryFilters: {
        all: 'Све слике',
        living: 'Дневна и кухиња',
        bedrooms: 'Спаваће собе',
        balcony: 'Балкон и поглед',
        exterior: 'Спољашњост',
      },
      galleryEmptyCategory: 'Још увек нема фотографија у овој категорији.',
      galleryShowAll: 'Прикажи све слике',
      galleryFutureNote: 'Нове фотографије у фолдеру public/images/{slug}/ се аутоматски оптимизују у WebP.',
      mapTitle: 'Мапа Ханиотија',
      openMap: 'Отвори већу мапу',
      distancesTitle: 'Кључне удаљености',
      tipsTitle: 'У околини',
      directBookingTitle: 'Директан упит власнику',
      directBookingNote: 'Статичне цене и календар доступности нису објављени. Пошаљите жељене датуме за тренутну расположивост и услове.',
    },
    region: {
      kicker: 'Обала',
      title: 'Миран боравак у Ханиотију',
      lead: 'На заштићеној источној обали Ханиотија са погледом на мирни залив Торонеос, наше три резиденције спајају тишину зеленила са лаким приступом плажама, тавернама и аеродрому у Солуну (SKG).',
      points: [
        {
          title: 'Мирно Егејско море',
          text: 'Јутарње купање испред саме обале у бистрој и плиткој води погодној за породице и опуштен одмор.',
        },
        {
          title: 'Живот места надохват руке',
          text: 'Пекаре, приморске таверне, апотеке и вечерње шеталиште на неколико минута од сваке куће.',
        },
        {
          title: 'Једноставан долазак са SKG',
          text: 'Око 70–75 минута вожње од Међународног аеродрома у Солуну (SKG).',
        },
      ],
    },
    faq: {
      kicker: 'Пре него што пишете',
      title: 'Честа питања и кућни ред',
      lead: 'Основне информације о месечним и сезонским боравцима, поступку резервације, доласку и реду у нашим комплексима у Ханиотију.',
    },
    inquiry: {
      kicker: 'Директан контакт',
      title: 'Проверите доступност',
      lead: 'Сваки упит стиже директно власнику. Резиденција коју тренутно гледате је већ изабрана испод — можете је променити у сваком тренутку.',
      propertyLabel: 'Изабрана резиденција',
      checkInLabel: 'Жељени долазак / почетак',
      checkOutLabel: 'Жељени одлазак / крај',
      datesHint: 'Одаберите оквирне датуме или опишите флексибилне месеце у поруци.',
      guestsLabel: 'Број гостију',
      guestOption: 'гостију',
      guestOptionSingle: 'гост',
      nameLabel: 'Име и презиме',
      namePlaceholder: 'нпр. Марија Петровић',
      emailLabel: 'Е-пошта',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'Телефон / WhatsApp / Viber (опционо)',
      phonePlaceholder: '+381 6... или међународни формат',
      messageLabel: 'Порука и питања',
      messagePlaceholder: 'Наведите жељени месец или период, флексибилност датума и сва питања о смештају...',
      turnstileDev: 'Заштита од аутоматских нежељених порука.',
      turnstileRequired: 'Молимо вас да завршите безбедносну проверу пре слања.',
      submit: 'Пошаљите директан упит',
      submitting: 'Слање...',
      successTitle: 'Упит је примљен',
      successBody: 'Хвала што сте контактирали Mesthanefs Halkidiki Residences. Ваша порука је послата директно власнику, који ће вам ускоро одговорити на е-пошту.',
      sendAnother: 'Пошаљите нови упит',
      errorGeneric: 'Тренутно није могуће послати упит. Покушајте поново за кратко.',
      errorRateLimit: 'Са ваше мреже је недавно послато превише упита. Сачекајте 15 минута и покушајте поново.',
      errorValidation: 'Молимо вас да проверите означена поља и покушате поново.',
      validation: {
        property: 'Изаберите резиденцију.',
        name: 'Унесите име и презиме (најмање 2 карактера).',
        email: 'Унесите исправну адресу е-поште.',
        phone: 'Унесите исправан број телефона, WhatsApp или Viber.',
        message: 'Напишите кратку поруку (најмање 10 карактера).',
        dates: 'Датум одласка мора бити после датума доласка.',
      },
      ownerBoxTitle: 'Лични одговор власника',
      ownerBoxBody: 'Без посредника, провизија платформи и аутоматских шаблона — на свако питање власник одговара лично.',
    },
    lightbox: {
      close: 'Затвори',
      prev: 'Претходна фотографија',
      next: 'Следећа фотографија',
      of: 'од',
    },
    footer: {
      copyright: 'Mesthanefs Halkidiki Residences. Сва права задржана.',
      location: 'Ханиоти, Халкидики, Грчка',
      domain: 'apartments.mesthanefs.gr',
      properties: 'Резиденција',
      locationLink: 'Ханиоти',
      faq: 'Питања',
      inquire: 'Упит',
    },
  },
  mk: {
    brand: 'Mesthanefs Residences',
    brandFull: 'Mesthanefs Halkidiki Residences',
    pageTitle: 'Mesthanefs Halkidiki Residences | Сместување во Ханиоти',
    nav: {
      residenceMenuLabel: 'Резиденции',
      toggleTheme: 'Вклучи/исклучи ноќен режим',
      lightMode: 'Ден',
      darkMode: 'Ноќ',
      openMenu: 'Отвори мени',
      closeMenu: 'Затвори мени',
      inquire: 'Барање',
      scrollToTop: 'Назад на врв',
    },
    hero: {
      kicker: 'Ханиоти, Халкидики · Грција',
      headline: 'Крајбрежни резиденции во Грција за мирен летен престој',
      lead: 'Два внимателно реновирани апартмани покрај самото море и двокатна мезонета со градина во Ханиоти — достапни исклучиво преку директно барање до сопственикот.',
      ctaPrimary: 'Погледнете ја резиденцијата',
      ctaSecondary: 'Испратете барање',
    },
    tabs: {
      overview: 'Преглед',
      gallery: 'Галерија',
      amenities: 'Удобности',
      location: 'Локација',
      inquire: 'Барање и престој',
    },
    property: {
      apartment: 'Апартман',
      maisonette: 'Мезонета',
      size: 'Површина',
      outdoorTotal: 'со двор',
      plot: 'плац',
      level: 'Кат / ниво',
      bedrooms: 'Спални соби',
      bathrooms: 'Бањи',
      bathShort: 'бања',
      bathShortPlural: 'бањи',
      capacity: 'Гости',
      upTo: 'До',
      sqmUnit: 'm²',
      spitogatosListing: 'Оглас Spitogatos',
      highlightsTitle: 'Клучни карактеристики',
      renovationsTitle: 'Неодамнешни реновирања',
      videoSoon: 'Место за видео',
      openGallery: 'Отвори галерија',
      selectProperty: 'Испратете барање за оваа резиденција',
      selectPropertyHint: 'Прашајте директно за тековна достапност, посакувани месеци и услови за престој.',
      switchLabel: 'Резиденција',
      galleryFilters: {
        all: 'Сите фотографии',
        living: 'Дневна и кујна',
        bedrooms: 'Спални соби',
        balcony: 'Балкон и поглед',
        exterior: 'Надворешност',
      },
      galleryEmptyCategory: 'Сè уште нема фотографии во оваа категорија.',
      galleryShowAll: 'Прикажи ги сите',
      galleryFutureNote: 'Новите фотографии во папката public/images/{slug}/ автоматски се оптимизираат во WebP.',
      mapTitle: 'Карта на Ханиоти',
      openMap: 'Отвори поголема карта',
      distancesTitle: 'Главни растојанија',
      tipsTitle: 'Во околината',
      directBookingTitle: 'Директно барање до сопственикот',
      directBookingNote: 'Не се објавуваат фиксни цени ниту календар. Напишете ги вашите посакувани датуми за тековна достапност и услови.',
    },
    region: {
      kicker: 'Крајбрежјето',
      title: 'Мирен престој во Ханиоти',
      lead: 'На заштитениот источен брег на Ханиоти со поглед кон мирниот залив Торонеос, нашите три резиденции спојуваат зеленило и мир со лесен пристап до плажи, таверни и аеродромот во Солун (SKG).',
      points: [
        {
          title: 'Мирно Егејско море',
          text: 'Утринско пливање веднаш пред брегот во бистра и плитка вода, погодна за семејства и опуштени летни денови.',
        },
        {
          title: 'Живо место на чекор до вас',
          text: 'Пекари, таверни покрај море, аптеки и вечерно шеталиште на неколку минути пеш од секоја куќа.',
        },
        {
          title: 'Лесен пристап од аеродромот SKG',
          text: 'Околу 70–75 минути возење од Меѓународниот аеродром во Солун (SKG).',
        },
      ],
    },
    faq: {
      kicker: 'Пред да пишете',
      title: 'Често поставувани прашања и куќен ред',
      lead: 'Основни информации за месечни и сезонски престои, постапка за договор, пристигнување и ред во нашите комплекси во Ханиоти.',
    },
    inquiry: {
      kicker: 'Директен контакт',
      title: 'Проверете достапност',
      lead: 'Секое барање стигнува директно до сопственикот. Резиденцијата што ја разгледувате е веќе избрана подолу — секогаш можете да ја смените.',
      propertyLabel: 'Избрана резиденција',
      checkInLabel: 'Посакувано пристигнување / почеток',
      checkOutLabel: 'Посакувано заминување / крај',
      datesHint: 'Изберете приближни датуми или опишете флексибилни месеци во пораката.',
      guestsLabel: 'Број на гости',
      guestOption: 'гости',
      guestOptionSingle: 'гостин',
      nameLabel: 'Име и презиме',
      namePlaceholder: 'пр. Марија Стојановска',
      emailLabel: 'Е-пошта',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'Телефон / WhatsApp / Viber (незадолжително)',
      phonePlaceholder: '+389 7... или меѓународен формат',
      messageLabel: 'Порака и прашања',
      messagePlaceholder: 'Наведете посакуван месец или период, флексибилност со датуми и прашања за сместувањето...',
      turnstileDev: 'Заштита од автоматски несакани пораки.',
      turnstileRequired: 'Ве молиме завршете ја безбедносната проверка пред испраќање.',
      submit: 'Испрати директно барање',
      submitting: 'Се испраќа...',
      successTitle: 'Барањето е примено',
      successBody: 'Ви благодариме што се обративте до Mesthanefs Halkidiki Residences. Вашата порака е испратена директно до сопственикот, кој наскоро ќе ви одговори.',
      sendAnother: 'Испрати ново барање',
      errorGeneric: 'Во моментов не можевме да го испратиме барањето. Обидете се повторно за кратко.',
      errorRateLimit: 'Неодамна беа испратени премногу барања од вашата мрежа. Почекајте 15 минути и обидете се повторно.',
      errorValidation: 'Ве молиме проверете ги означените полиња и обидете се повторно.',
      validation: {
        property: 'Ве молиме изберете резиденција.',
        name: 'Внесете име и презиме (најмалку 2 знаци).',
        email: 'Внесете валидна адреса на е-пошта.',
        phone: 'Внесете валиден телефонски број, WhatsApp или Viber.',
        message: 'Напишете кратка порака (најмалку 10 знаци).',
        dates: 'Датумот на заминување треба да биде по датумот на пристигнување.',
      },
      ownerBoxTitle: 'Личен одговор од сопственикот',
      ownerBoxBody: 'Без посредници, провизии на платформи и автоматски одговори — на секоја порака сопственикот одговара лично.',
    },
    lightbox: {
      close: 'Затвори',
      prev: 'Претходна фотографија',
      next: 'Следна фотографија',
      of: 'од',
    },
    footer: {
      copyright: 'Mesthanefs Halkidiki Residences. Сите права се задржани.',
      location: 'Ханиоти, Халкидики, Грција',
      domain: 'apartments.mesthanefs.gr',
      properties: 'Резиденција',
      locationLink: 'Ханиоти',
      faq: 'Прашања',
      inquire: 'Барање',
    },
  },
};
