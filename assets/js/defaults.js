(function () {
  var telegram = 'https://t.me/Language_time883';

  var content = {
    id: 'main',
    brand: 'Turk Tili',
    hero_tag: '\uD83C\uDDF9\uD83C\uDDF7 Online va offline kurs',
    hero_title: 'Turk tili \u2013',
    hero_accent: 'siz kutgan natija!',
    hero_lead: 'Noldan boshlab B1, B2 va C1 darajagacha. 3 oy ichida sertifikat imtihoniga tayyorgarlik \u2013 tajribali ustoz bilan.',
    hero_image: '',
    primary_cta_text: 'Birinchi dars bepul',
    primary_cta_link: telegram,
    secondary_cta_text: 'Narxlarni ko\u02BBrish',
    secondary_cta_link: '#narxlar',
    advantages_title: 'Nega aynan biz?',
    advantages_subtitle: 'Muntazam darslar \u2013 maqsad sari ishonchli qadam.',
    steps_title: 'Kurs qanday o\u02BAtadi?',
    steps_subtitle: 'Noldan imtihongacha \u2013 3 ta aniq qadam.',
    courses_title: 'Kurs narxlari',
    courses_subtitle: 'Birinchi dars \u2013 bepul. Qulay narxlar, aniq natija.',
    teachers_title: 'O\u02BBqituvchilar',
    teachers_subtitle: 'Har bir o\u02BBquvchiga individual e\u02BBtibor va tushunarli tushuntirish.',
    about_title: 'Markaz haqida',
    about_text: 'Turk Tili Kurslari \u2013 B1 \u00B7 B2 \u00B7 C1. Online va offline formatlarda turk tilini noldan o\u02BBrganish, so\u02BBzlashuv va grammatika mashg\u02BBulotlari hamda 3 oy ichida sertifikat imtihoniga tayyorgarlik.',
    reviews_title: 'O\u02BBquvchilar fikrlari',
    reviews_subtitle: 'O\u02BBquvchilarimizning sertifikat va fikrlarini Telegram kanalimizda ko\u02BBring.',
    contact_title: 'Aloqa',
    contact_subtitle: 'Savollaringiz bormi? Biz bilan bog\u02BBlaning yoki birinchi bepul darsga yoziling.',
    signup_title: 'Birinchi dars bepul!',
    signup_text: 'Ismingiz va telefon raqamingizni qoldiring \u2013 Telegram orqali siz bilan bog\u02BBlanamiz.',
    phone_1: '+998 99 903 58 18',
    phone_2: '+998 50 729 06 19',
    address: '',
    telegram: telegram,
    instagram: 'https://www.instagram.com/turktili_kurslari_',
    results_link: 'https://t.me/languagezuhraturk',
    footer_note: 'Turk Tili Kurslari \u2013 B1 \u00B7 B2 \u00B7 C1',
    stats: [
      { value: '17,7 ming+', label: 'Instagram obunachilar' },
      { value: 'B1\u2013C1', label: 'Darajalar' },
      { value: '3 oy', label: 'Imtihonga tayyorgarlik' },
      { value: 'Bepul', label: 'Birinchi dars' }
    ],
    advantages: [
      { icon: '\uD83D\uDC69\u200D\uD83C\uDFEB', title: 'Tajribali ustoz', text: 'Har bir o\u02BBquvchiga individual e\u02BBtibor va tushunarli tushuntirish.' },
      { icon: '\uD83D\uDCDC', title: 'Sertifikat imtihoni', text: '3 oyda sertifikat imtihoniga to\u02BBliq tayyorgarlik.' },
      { icon: '\uD83D\uDDE3\uFE0F', title: 'So\u02BBzlashuv va grammatika', text: 'Gapirish, o\u02BBqish va yozish ko\u02BBnikmalari birgalikda rivojlanadi.' },
      { icon: '\uD83D\uDCBB', title: 'Online va offline', text: 'O\u02BBzingizga qulay formatni tanlang \u2013 masofadan yoki sinfxonada.' }
    ],
    steps: [
      { title: 'Turk tilini noldan o\u02BBrganish.', text: 'Alifbo, asosiy grammatika va kundalik so\u02BBzlar.' },
      { title: 'Gapirish, o\u02BBqish va yozish.', text: 'Amaliy mashg\u02BBulotlar va doimiy takrorlash.' },
      { title: '3 oyda imtihonga tayyorgarlik.', text: 'Sertifikat imtihoniga (B1, B2/C1) tayyor bo\u02BBlasiz.' }
    ]
  };

  var courses = [
    {
      id: 'group',
      title: 'Guruhli darslar',
      price: 500000,
      period: 'so\u02BBm / oy',
      description: '',
      features: ['Tajribali ustoz', 'Grammatika va so\u02BBzlashuv', 'Imtihonga tayyorgarlik'],
      badge: '',
      cta_text: 'Yozilish',
      cta_link: telegram,
      sort_order: 1,
      active: true
    },
    {
      id: 'individual',
      title: 'Individual darslar',
      price: 1500000,
      period: 'so\u02BBm / oy',
      description: '',
      features: ['Shaxsiy dastur', 'Qulay vaqt jadvali', 'Maksimal e\u02BBtibor'],
      badge: 'Tezkor natija',
      cta_text: 'Yozilish',
      cta_link: telegram,
      sort_order: 2,
      active: true
    }
  ];

  var teachers = [
    {
      id: 'ustoz',
      name: 'Tajribali ustoz',
      role: '',
      bio: 'Har bir o\u02BBquvchiga individual e\u02BBtibor va tushunarli tushuntirish.',
      photo_url: '',
      sort_order: 1,
      active: true
    }
  ];

  window.TurkTili = window.TurkTili || {};
  window.TurkTili.defaults = {
    content: content,
    courses: courses,
    teachers: teachers,
    reviews: []
  };
})();
