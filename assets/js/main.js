(function () {
  var api = window.TurkTili.api;
  var defaults = window.TurkTili.defaults;
  var currentContent = defaults.content;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeUrl(value) {
    var url = String(value == null ? '' : value).trim();
    return /^(https?:\/\/|tel:|mailto:|\/|#)/i.test(url) ? url : '#';
  }

  function asArray(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try { var parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; }
      catch (e) { return []; }
    }
    return [];
  }

  function activeRows(rows) {
    return asArray(rows).filter(function (row) { return row && row.active !== false; })
      .sort(function (a, b) { return Number(a.sort_order || 0) - Number(b.sort_order || 0); });
  }

  function formatPrice(value) {
    var number = Number(value);
    if (!isFinite(number)) return escapeHtml(value);
    return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function bind(name, value) {
    document.querySelectorAll('[data-bind="' + name + '"]').forEach(function (node) {
      node.textContent = value == null ? '' : value;
    });
  }

  function setLink(id, url) {
    var node = document.getElementById(id);
    if (!node) return;
    var href = safeUrl(url);
    node.href = href;
    if (href !== '#') { node.target = '_blank'; node.rel = 'noopener'; }
  }

  function renderStats(stats) {
    document.getElementById('statsGrid').innerHTML = asArray(stats).map(function (item) {
      return '<div><strong>' + escapeHtml(item.value) + '</strong><span>' + escapeHtml(item.label) + '</span></div>';
    }).join('');
  }

  function renderAdvantages(items) {
    document.getElementById('advantagesGrid').innerHTML = asArray(items).map(function (item) {
      return '<article class="card reveal"><div class="feature-icon" aria-hidden="true">' + escapeHtml(item.icon || '✦') +
        '</div><h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.text) + '</p></article>';
    }).join('');
  }

  function renderSteps(items) {
    document.getElementById('stepsList').innerHTML = asArray(items).map(function (item) {
      return '<article class="step reveal"><div><h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.text) + '</p></div></article>';
    }).join('');
  }

  function renderCourses(rows, content) {
    var node = document.getElementById('coursesGrid');
    var courses = activeRows(rows);
    if (!courses.length) {
      node.innerHTML = '<div class="empty-state"><strong>Kurslar tez orada qo\'shiladi</strong></div>';
      return;
    }
    node.innerHTML = courses.map(function (course) {
      var features = asArray(course.features).map(function (feature) {
        return '<li>' + escapeHtml(feature) + '</li>';
      }).join('');
      var badge = course.badge ? '<span class="price-badge">' + escapeHtml(course.badge) + '</span>' : '';
      return '<article class="card price-card reveal ' + (course.badge ? 'featured' : '') + '">' + badge +
        '<h3>' + escapeHtml(course.title) + '</h3>' +
        '<div class="price-amount">' + formatPrice(course.price) + '</div>' +
        '<div class="price-period">' + escapeHtml(course.period || 'so\'m / oy') + '</div>' +
        (course.description ? '<p class="price-desc">' + escapeHtml(course.description) + '</p>' : '') +
        '<ul class="price-features">' + features + '</ul>' +
        '<a class="btn" href="' + safeUrl(course.cta_link || content.telegram) + '" target="_blank" rel="noopener">' +
        escapeHtml(course.cta_text || 'Yozilish') + '</a></article>';
    }).join('');
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('') || '?';
  }

  function renderTeachers(rows) {
    var node = document.getElementById('teachersGrid');
    var teachers = activeRows(rows);
    if (!teachers.length) {
      node.innerHTML = '<div class="empty-state"><strong>O\'qituvchilar haqida ma\'lumot tez orada qo\'shiladi</strong></div>';
      return;
    }
    node.innerHTML = teachers.map(function (teacher) {
      var photo = teacher.photo_url
        ? '<img class="avatar" src="' + escapeHtml(safeUrl(teacher.photo_url)) + '" alt="' + escapeHtml(teacher.name) + '">'
        : '<div class="avatar avatar-fallback" aria-hidden="true">' + escapeHtml(initials(teacher.name)) + '</div>';
      return '<article class="card teacher-card reveal">' + photo +
        '<h3>' + escapeHtml(teacher.name) + '</h3>' +
        (teacher.role ? '<p style="color:var(--green);font-weight:700;font-size:14px">' + escapeHtml(teacher.role) + '</p>' : '') +
        (teacher.bio ? '<p>' + escapeHtml(teacher.bio) + '</p>' : '') + '</article>';
    }).join('');
  }

  function renderReviews(rows, content) {
    var node = document.getElementById('reviewsGrid');
    var reviews = activeRows(rows);
    if (!reviews.length) {
      node.innerHTML = '<div class="empty-state"><strong>O\'quvchilar fikrlari Telegram kanalida</strong>' +
        '<p>Sertifikatlar va haqiqiy sharhlar bilan kanalimizda tanishing.</p></div>';
      return;
    }
    node.innerHTML = reviews.map(function (review) {
      var photo = review.photo_url
        ? '<img class="avatar" src="' + escapeHtml(safeUrl(review.photo_url)) + '" alt="' + escapeHtml(review.author) + '">'
        : '<div class="avatar avatar-fallback" aria-hidden="true">' + escapeHtml(initials(review.author)) + '</div>';
      return '<article class="card review-card reveal"><div class="review-quote" aria-hidden="true">“</div>' +
        '<p class="review-text">' + escapeHtml(review.text) + '</p>' +
        '<div class="review-author">' + photo + '<span>' + escapeHtml(review.author) + '</span></div></article>';
    }).join('');
    setLink('resultsButton', content.results_link);
  }

  function renderContacts(content) {
    var html = '';
    var phones = [content.phone_1, content.phone_2].filter(Boolean);
    if (phones.length) {
      html += '<article class="card contact-card reveal"><span class="contact-icon" aria-hidden="true">📞</span><div>' +
        '<strong>Telefon</strong><div class="contact-stack">' + phones.map(function (phone) {
          return '<a href="' + safeUrl('tel:' + String(phone).replace(/[^\d+]/g, '')) + '">' + escapeHtml(phone) + '</a>';
        }).join('') + '</div></div></article>';
    }
    if (content.telegram) {
      html += '<article class="card contact-card reveal"><span class="contact-icon" aria-hidden="true">✈️</span><div>' +
        '<strong>Telegram</strong><a href="' + safeUrl(content.telegram) + '" target="_blank" rel="noopener">Yozishish</a></div></article>';
    }
    if (content.instagram) {
      html += '<article class="card contact-card reveal"><span class="contact-icon" aria-hidden="true">📷</span><div>' +
        '<strong>Instagram</strong><a href="' + safeUrl(content.instagram) + '" target="_blank" rel="noopener">Sahifamiz</a></div></article>';
    }
    if (content.address) {
      html += '<article class="card contact-card reveal"><span class="contact-icon" aria-hidden="true">📍</span><div>' +
        '<strong>Manzil</strong><span class="value">' + escapeHtml(content.address) + '</span></div></article>';
    }
    document.getElementById('contactGrid').innerHTML = html;
  }

  function render(data) {
    var content = Object.assign({}, defaults.content, data.content || {});
    currentContent = content;
    var courses = data.courses || defaults.courses;
    var teachers = data.teachers || defaults.teachers;
    var reviews = data.reviews || defaults.reviews;

    bind('brand', content.brand);
    bind('heroTag', content.hero_tag);
    bind('heroTitle', content.hero_title);
    bind('heroAccent', content.hero_accent);
    bind('heroLead', content.hero_lead);
    bind('headerCta', content.primary_cta_text);
    bind('advantagesTitle', content.advantages_title);
    bind('advantagesSubtitle', content.advantages_subtitle);
    bind('stepsTitle', content.steps_title);
    bind('stepsSubtitle', content.steps_subtitle);
    bind('coursesTitle', content.courses_title);
    bind('coursesSubtitle', content.courses_subtitle);
    bind('teachersTitle', content.teachers_title);
    bind('teachersSubtitle', content.teachers_subtitle);
    bind('aboutTitle', content.about_title);
    bind('aboutText', content.about_text);
    bind('reviewsTitle', content.reviews_title);
    bind('reviewsSubtitle', content.reviews_subtitle);
    bind('contactTitle', content.contact_title);
    bind('contactSubtitle', content.contact_subtitle);
    bind('signupTitle', content.signup_title);
    bind('signupText', content.signup_text);
    bind('footerNote', content.footer_note);

    var primary = document.getElementById('heroPrimary');
    primary.textContent = content.primary_cta_text;
    primary.href = safeUrl(content.primary_cta_link);
    var secondary = document.getElementById('heroSecondary');
    secondary.textContent = content.secondary_cta_text;
    secondary.href = safeUrl(content.secondary_cta_link);

    var photo = document.getElementById('heroPhoto');
    if (content.hero_image && safeUrl(content.hero_image) !== '#') {
      document.getElementById('heroPhotoImg').src = safeUrl(content.hero_image);
      photo.hidden = false;
    } else {
      photo.hidden = true;
    }

    renderStats(content.stats);
    renderAdvantages(content.advantages);
    renderSteps(content.steps);
    renderCourses(courses, content);
    renderTeachers(teachers);
    renderReviews(reviews, content);
    renderContacts(content);

    setLink('resultsInline', content.results_link);
    setLink('resultsButton', content.results_link);
    setLink('footerTelegram', content.telegram);
    setLink('footerInstagram', content.instagram);
    setLink('footerResults', content.results_link);
    document.getElementById('year').textContent = new Date().getFullYear();
    observeReveals();
  }

  var observer;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (node) { node.classList.add('visible'); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
        });
      }, { threshold: .08 });
    }
    document.querySelectorAll('.reveal:not(.visible)').forEach(function (node) { observer.observe(node); });
  }

  async function load() {
    var result = {
      content: null, courses: null, teachers: null, reviews: null
    };
    if (api.configured()) {
      var requests = await Promise.allSettled([
        api.getContent().then(function (rows) { return rows && rows[0] || null; }),
        api.list('courses'),
        api.list('teachers'),
        api.list('reviews')
      ]);
      result.content = requests[0].status === 'fulfilled' ? requests[0].value : null;
      result.courses = requests[1].status === 'fulfilled' ? requests[1].value : null;
      result.teachers = requests[2].status === 'fulfilled' ? requests[2].value : null;
      result.reviews = requests[3].status === 'fulfilled' ? requests[3].value : null;
    }
    render(result);
  }

  function setupForm() {
    var content = currentContent;
    var form = document.getElementById('signupForm');
    var status = document.getElementById('formStatus');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = document.getElementById('signupName').value.trim();
      var phone = document.getElementById('signupPhone').value.trim();
      var level = document.getElementById('signupLevel').value;
      if (!name || !phone) {
        status.className = 'form-status';
        status.textContent = 'Ism va telefon raqamini kiriting.';
        return;
      }
      var message = 'Assalomu alaykum! Turk tili kursiga yozilmoqchiman.\nIsm: ' + name +
        '\nTelefon: ' + phone + '\nDaraja: ' + level;
      var telegram = String(content.telegram || defaults.content.telegram).split('?')[0];
      window.open(telegram + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
      status.className = 'form-status ok';
      status.textContent = 'Telegram ochildi. Xabarni yuborishni unutmang!';
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mainNav');
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    observeReveals();
    load().then(function () {
      setupForm();
    });
  });
})();
