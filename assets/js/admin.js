(function () {
  var api = window.TurkTili.api;
  var defaults = window.TurkTili.defaults;

  var pages = {
    courses: { title: 'Kurslar', subtitle: 'Kurslar, narxlar va tavsiflar' },
    teachers: { title: "O'qituvchilar", subtitle: "O'qituvchilar ma'lumotlari va rasmlari" },
    reviews: { title: 'Fikrlar', subtitle: "O'quvchilar fikrlari va sharhlari" },
    content: { title: 'Sayt matnlari', subtitle: 'Landing page matnlari va kontakt ma\'lumotlari' },
    media: { title: 'Rasmlar', subtitle: 'Hero qismi rasmini boshqarish' },
    admins: { title: 'Adminlar', subtitle: 'Sayt boshqaruvchilarini qo\'shish va o\'chirish' }
  };

  var configs = {
    courses: {
      table: 'courses',
      fields: [
        { key: 'title', label: 'Kurs nomi', type: 'text', required: true },
        { key: 'price', label: 'Narxi (so\'m)', type: 'number', required: true },
        { key: 'period', label: 'Davomiyligi', type: 'text' },
        { key: 'badge', label: 'Yorliq (masalan: Tezkor natija)', type: 'text' },
        { key: 'description', label: 'Qisqa tavsif', type: 'textarea', wide: true },
        { key: 'features', label: 'Afzalliklar (har biri alohida qatorda)', type: 'lines', wide: true },
        { key: 'cta_text', label: 'Tugma matni', type: 'text' },
        { key: 'cta_link', label: 'Tugma havolasi', type: 'text' },
        { key: 'sort_order', label: 'Tartib raqami', type: 'number' },
        { key: 'active', label: 'Saytda ko\'rsatish', type: 'checkbox' }
      ]
    },
    teachers: {
      table: 'teachers',
      fields: [
        { key: 'name', label: 'Ismi', type: 'text', required: true },
        { key: 'role', label: 'Lavozimi', type: 'text' },
        { key: 'bio', label: 'Ma\'lumoti', type: 'textarea', wide: true },
        { key: 'photo_url', label: 'Rasm', type: 'image', wide: true },
        { key: 'sort_order', label: 'Tartib raqami', type: 'number' },
        { key: 'active', label: 'Saytda ko\'rsatish', type: 'checkbox' }
      ]
    },
    reviews: {
      table: 'reviews',
      fields: [
        { key: 'author', label: 'O\'quvchi ismi', type: 'text', required: true },
        { key: 'text', label: 'Fikr matni', type: 'textarea', required: true, wide: true },
        { key: 'photo_url', label: 'Rasm', type: 'image', wide: true },
        { key: 'sort_order', label: 'Tartib raqami', type: 'number' },
        { key: 'active', label: 'Saytda ko\'rsatish', type: 'checkbox' }
      ]
    }
  };

  var contentGroups = [
    { title: 'Bosh qism (Hero)', fields: [
      ['brand', 'Brend nomi', 'text'], ['hero_tag', 'Kichik yorliq', 'text'],
      ['hero_title', 'Sarlavha', 'text'], ['hero_accent', 'Sarlavha urg\'usi', 'text'],
      ['hero_lead', 'Qisqa tavsif', 'textarea']
    ]},
    { title: 'Tugmalar', fields: [
      ['primary_cta_text', 'Asosiy tugma matni', 'text'], ['primary_cta_link', 'Asosiy tugma havolasi', 'text'],
      ['secondary_cta_text', 'Ikkinchi tugma matni', 'text'], ['secondary_cta_link', 'Ikkinchi tugma havolasi', 'text']
    ]},
    { title: 'Afzalliklar', fields: [
      ['advantages_title', 'Sarlavha', 'text'], ['advantages_subtitle', 'Qisqa tavsif', 'text'],
      ['advantages', 'Afzalliklar ro\'yxati (JSON)', 'json']
    ]},
    { title: 'Kurs jarayoni', fields: [
      ['steps_title', 'Sarlavha', 'text'], ['steps_subtitle', 'Qisqa tavsif', 'text'],
      ['steps', 'Bosqichlar ro\'yxati (JSON)', 'json']
    ]},
    { title: 'Kurslar bo\'limi', fields: [
      ['courses_title', 'Sarlavha', 'text'], ['courses_subtitle', 'Qisqa tavsif', 'text']
    ]},
    { title: "O'qituvchilar va markaz", fields: [
      ['teachers_title', "O'qituvchilar sarlavhasi", 'text'], ['teachers_subtitle', "O'qituvchilar tavsifi", 'text'],
      ['about_title', 'Markaz sarlavhasi', 'text'], ['about_text', 'Markaz haqida matn', 'textarea']
    ]},
    { title: 'Fikrlar', fields: [
      ['reviews_title', 'Sarlavha', 'text'], ['reviews_subtitle', 'Qisqa tavsif', 'text']
    ]},
    { title: 'Aloqa ma\'lumotlari', fields: [
      ['contact_title', 'Sarlavha', 'text'], ['contact_subtitle', 'Qisqa tavsif', 'text'],
      ['phone_1', 'Telefon 1', 'text'], ['phone_2', 'Telefon 2', 'text'],
      ['address', 'Manzil', 'text'], ['telegram', 'Telegram havolasi', 'text'],
      ['instagram', 'Instagram havolasi', 'text'], ['results_link', 'Natijalar kanali havolasi', 'text']
    ]},
    { title: 'Ro\'yxatdan o\'tish va footer', fields: [
      ['signup_title', 'Ro\'yxatdan o\'tish sarlavhasi', 'text'], ['signup_text', 'Ro\'yxatdan o\'tish matni', 'textarea'],
      ['footer_note', 'Footer matni', 'text'], ['stats', 'Statistika (JSON)', 'json']
    ]}
  ];

  var state = { tab: 'courses', content: defaults.content, editing: null, role: null };

  function $(id) { return document.getElementById(id); }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var toastTimer;
  function toast(message, isError) {
    var node = $('toast');
    node.textContent = message;
    node.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.className = 'toast'; }, 4000);
  }

  async function authToken() {
    var token = await api.accessToken();
    if (!token) { showLogin(); throw new Error('Tizimga qaytadan kiring.'); }
    return token;
  }

  function showLogin() {
    $('appView').hidden = true;
    $('loginView').hidden = false;
  }

  function showApp() {
    $('loginView').hidden = true;
    $('appView').hidden = false;
    $('adminsNav').hidden = state.role !== 'superadmin';
    if (state.tab === 'admins' && state.role !== 'superadmin') state.tab = 'courses';
    loadAll();
  }

  async function initApp() {
    var token = await authToken();
    var role = await api.currentRole(token);
    if (!role) {
      api.signOut();
      $('loginError').textContent = 'Sizda admin huquqi yo\'q. Superadmin bilan bog\'laning.';
      showLogin();
      return;
    }
    state.role = role;
    showApp();
  }

  function setTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.side-nav button').forEach(function (button) {
      button.classList.toggle('active', button.getAttribute('data-tab') === tab);
    });
    Object.keys(pages).forEach(function (name) { $('tab-' + name).hidden = name !== tab; });
    $('pageTitle').textContent = pages[tab].title;
    $('pageSubtitle').textContent = pages[tab].subtitle;
    $('addButton').hidden = !configs[tab] && tab !== 'admins';
    if (configs[tab]) loadList(tab);
    if (tab === 'content') renderContentForm(state.content);
    if (tab === 'media') renderHeroMedia(state.content);
    if (tab === 'admins') loadAdmins();
  }

  function listMeta(tab, row) {
    if (tab === 'courses') {
      var price = new Number(row.price).toLocaleString('uz-UZ').replace(/,/g, ' ');
      return price + ' so\'m' + (row.period ? ' / ' + row.period : '') +
        (row.features && row.features.length ? ' · ' + row.features.join(' · ') : '');
    }
    if (tab === 'teachers') return row.bio || row.role || '';
    return row.text || '';
  }

  function renderList(tab, rows) {
    var node = $(tab + 'List');
    if (!rows.length) {
      node.innerHTML = '<div class="empty-list">Hozircha yozuv yo\'q. "Qo\'shish" tugmasi bilan yangi yozuv kiriting.</div>';
      return;
    }
    node.innerHTML = rows.sort(function (a, b) {
      return Number(a.sort_order || 0) - Number(b.sort_order || 0);
    }).map(function (row) {
      var title = tab === 'courses' ? row.title : tab === 'teachers' ? row.name : row.author;
      var badge = row.badge ? '<span class="pill">' + escapeHtml(row.badge) + '</span>' : '';
      var status = row.active === false ? '<span class="pill muted">Yashirilgan</span>' : '';
      var price = tab === 'courses' ? '<span class="pill price">' +
        escapeHtml(new Number(row.price).toLocaleString('uz-UZ').replace(/,/g, ' ')) + ' so\'m</span>' : '';
      return '<article class="item-card"><div class="item-main"><div class="item-title">' +
        escapeHtml(title || 'Nomsiz') + price + badge + status + '</div><div class="item-meta">' +
        escapeHtml(listMeta(tab, row)) + '</div></div><div class="item-actions">' +
        '<button type="button" class="icon-btn" data-action="edit" data-id="' + escapeHtml(row.id) + '" aria-label="Tahrirlash">✏️</button>' +
        '<button type="button" class="icon-btn remove" data-action="delete" data-id="' + escapeHtml(row.id) + '" aria-label="O\'chirish">🗑️</button>' +
        '</div></article>';
    }).join('');
  }

  async function loadList(tab) {
    var node = $(tab + 'List');
    node.innerHTML = '<div class="empty-list">Yuklanmoqda...</div>';
    try {
      var token = await authToken();
      var rows = await api.list(configs[tab].table, token);
      renderList(tab, rows || []);
    } catch (error) {
      node.innerHTML = '<div class="empty-list">Yuklab bo\'lmadi: ' + escapeHtml(error.message) + '</div>';
    }
  }

  function renderAdmins(rows, viewerId) {
    var node = $('adminsList');
    if (!rows.length) {
      node.innerHTML = '<div class="empty-list">Hozircha admin yo\'q. "Qo\'shish" tugmasi bilan yangi admin yarating.</div>';
      return;
    }
    node.innerHTML = rows.map(function (row) {
      var isSuper = row.role === 'superadmin';
      var canDelete = row.user_id !== viewerId;
      var created = row.created_at ? new Date(row.created_at).toLocaleString('uz-UZ') : '';
      return '<article class="item-card"><div class="item-main"><div class="item-title">' +
        escapeHtml(row.email || 'Nomsiz') +
        '<span class="pill' + (isSuper ? ' super' : '') + '">' + (isSuper ? 'Superadmin' : 'Admin') + '</span>' +
        '</div><div class="item-meta">' + escapeHtml(created) + '</div></div><div class="item-actions">' +
        (canDelete ? '<button type="button" class="icon-btn remove" data-action="delete" data-id="' +
          escapeHtml(row.user_id) + '" aria-label="O\'chirish">🗑️</button>' : '') +
        '</div></article>';
    }).join('');
  }

  async function loadAdmins() {
    var node = $('adminsList');
    node.innerHTML = '<div class="empty-list">Yuklanmoqda...</div>';
    try {
      var token = await authToken();
      var data = await api.listAdmins(token);
      renderAdmins(data.admins || [], data.viewer_id);
    } catch (error) {
      node.innerHTML = '<div class="empty-list">Yuklab bo\'lmadi: ' + escapeHtml(error.message) + '</div>';
    }
  }

  async function loadAll() {
    try {
      var token = await authToken();
      var results = await Promise.allSettled([
        api.getContent(token), api.list('courses', token), api.list('teachers', token), api.list('reviews', token)
      ]);
      if (results[0].status === 'fulfilled' && results[0].value[0]) {
        state.content = Object.assign({}, defaults.content, results[0].value[0]);
      } else {
        state.content = defaults.content;
      }
      ['courses', 'teachers', 'reviews'].forEach(function (tab, index) {
        renderList(tab, results[index + 1].status === 'fulfilled' ? results[index + 1].value : []);
      });
      renderContentForm(state.content);
      renderHeroMedia(state.content);
    } catch (error) {
      toast(error.message, true);
    }
  }

  function fieldHtml(field, value) {
    var key = field.key || field[0];
    var label = field.label || field[1];
    var type = field.type || field[2] || 'text';
    var wide = field.wide || type === 'textarea' || type === 'lines' || type === 'json' ? ' wide' : '';
    if (type === 'checkbox') {
      return '<label class="check-row"><input type="checkbox" data-key="' + escapeHtml(key) + '"' +
        (value ? ' checked' : '') + '> ' + escapeHtml(label) + '</label>';
    }
    if (type === 'image') {
      return '<div class="image-field' + wide + '"><label class="form-row"><span>Rasm URL manzili</span>' +
        '<input type="text" data-key="photo_url" value="' + escapeHtml(value || '') + '"></label>' +
        '<label class="file-btn">Rasm yuklash<input type="file" data-upload="photo_url" accept="image/*" hidden></label>' +
        (value ? '<img class="image-preview" src="' + escapeHtml(value) + '" alt="Tanlangan rasm">' : '') + '</div>';
    }
    if (type === 'textarea' || type === 'lines' || type === 'json') {
      var text = type === 'lines' && Array.isArray(value) ? value.join('\n') :
        type === 'json' ? JSON.stringify(value == null ? [] : value, null, 2) : value || '';
      return '<label class="form-row' + wide + '"><span>' + escapeHtml(label) + '</span>' +
        '<textarea data-key="' + escapeHtml(key) + '" data-type="' + type + '">' + escapeHtml(text) + '</textarea>' +
        (type === 'json' ? '<span class="hint">To\'g\'ri JSON formatida kiriting: [{"..."}]</span>' :
          type === 'lines' ? '<span class="hint">Har bir afzallik yangi qatorda</span>' : '') + '</label>';
    }
    return '<label class="form-row' + wide + '"><span>' + escapeHtml(label) + '</span>' +
      '<input type="' + (type === 'number' ? 'number' : 'text') + '" data-key="' + escapeHtml(key) + '" value="' +
      escapeHtml(value == null ? '' : value) + '"></label>';
  }

  function openModal(tab, row) {
    var config = configs[tab];
    state.editing = { tab: tab, id: row ? row.id : null };
    $('modalTitle').textContent = row ? 'Tahrirlash' : 'Yangi qo\'shish';
    $('itemForm').innerHTML = config.fields.map(function (field) {
      var value = row ? row[field.key] : field.type === 'checkbox' ? true : field.type === 'number' ? 0 : '';
      return fieldHtml(field, value);
    }).join('') + '<div class="modal-actions"><button type="button" class="btn btn-light" id="modalCancel">Bekor qilish</button>' +
      '<button type="submit" class="btn">Saqlash</button></div>';
    $('modal').hidden = false;
    $('modalCancel').addEventListener('click', closeModal);
    setupUploads($('itemForm'));
  }

  function closeModal() {
    $('modal').hidden = true;
    state.editing = null;
  }

  function openAdminModal() {
    state.editing = { tab: 'admins', id: null };
    $('modalTitle').textContent = 'Yangi admin qo\'shish';
    $('itemForm').innerHTML =
      '<label class="form-row"><span>Email</span><input type="email" data-key="email" required autocomplete="off" placeholder="admin@misol.uz"></label>' +
      '<label class="form-row"><span>Parol (kamida 6 belgi)</span><input type="password" data-key="password" minlength="6" autocomplete="new-password" required></label>' +
      '<label class="form-row"><span>Huquq</span><select data-key="role"><option value="admin">Admin</option>' +
      '<option value="superadmin">Superadmin</option></select></label>' +
      '<p class="hint">Admin kontentni boshqaradi. Superadmin esa adminlarni ham qo\'shadi va o\'chiradi.</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-light" id="modalCancel">Bekor qilish</button>' +
      '<button type="submit" class="btn">Qo\'shish</button></div>';
    $('modal').hidden = false;
    $('modalCancel').addEventListener('click', closeModal);
  }

  async function submitAdminForm() {
    var form = $('itemForm');
    var payload = {
      email: form.querySelector('[data-key="email"]').value.trim(),
      password: form.querySelector('[data-key="password"]').value,
      role: form.querySelector('[data-key="role"]').value
    };
    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      var token = await authToken();
      await api.createAdmin(payload, token);
      closeModal();
      toast('Admin qo\'shildi.');
      loadAdmins();
    } finally {
      button.disabled = false;
    }
  }

  function collect(form, fields) {
    var payload = {};
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      var node = form.querySelector('[data-key="' + field.key + '"]');
      if (!node) continue;
      if (field.type === 'checkbox') payload[field.key] = node.checked;
      else if (field.type === 'number') payload[field.key] = node.value === '' ? null : Number(node.value);
      else if (field.type === 'lines') payload[field.key] = node.value.split('\n').map(function (line) { return line.trim(); }).filter(Boolean);
      else payload[field.key] = node.value.trim();
      if (field.required && (payload[field.key] === '' || payload[field.key] == null)) {
        throw new Error(field.label + ' to\'ldirilishi shart.');
      }
    }
    if (payload.sort_order == null) payload.sort_order = 999;
    return payload;
  }

  function setupUploads(form) {
    form.querySelectorAll('[data-upload]').forEach(function (input) {
      input.addEventListener('change', async function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var target = form.querySelector('[data-key="' + input.getAttribute('data-upload') + '"]');
        try {
          var token = await authToken();
          toast('Rasm yuklanmoqda...');
          var url = await api.uploadImage(file, token, 'media');
          target.value = url;
          var preview = form.querySelector('.image-preview');
          if (preview) { preview.src = url; preview.hidden = false; }
          toast('Rasm yuklandi. Saqlash tugmasini bosing.');
        } catch (error) {
          toast(error.message, true);
        }
      });
    });
  }

  function renderContentForm(content) {
    var form = $('contentForm');
    if (!form) return;
    form.innerHTML = contentGroups.map(function (group) {
      return '<div class="panel field-group"><h2>' + escapeHtml(group.title) + '</h2><div class="field-grid">' +
        group.fields.map(function (field) { return fieldHtml({ key: field[0], label: field[1], type: field[2] }, content[field[0]]); }).join('') +
        '</div></div>';
    }).join('') + '<div class="content-actions"><button type="submit" class="btn">O\'zgarishlarni saqlash</button></div>';
  }

  function renderHeroMedia(content) {
    var preview = $('heroPreview');
    var url = content.hero_image || '';
    $('heroImageUrl').value = url;
    if (url) {
      preview.style.backgroundImage = 'url("' + String(url).replace(/"/g, '%22') + '")';
      preview.textContent = '';
    } else {
      preview.style.backgroundImage = '';
      preview.textContent = 'Rasm tanlanmagan';
    }
  }

  async function saveContentValue(patch) {
    try {
      var token = await authToken();
      await api.saveContent(patch, token);
      state.content = Object.assign({}, state.content, patch);
      renderHeroMedia(state.content);
      toast('Saqlandi. Saytni yangilab ko\'ring.');
    } catch (error) {
      toast(error.message, true);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!api.configured()) {
      $('loginError').textContent = 'Avval assets/js/config.js faylida Supabase URL va anon kalitini kiriting.';
      $('loginButton').disabled = true;
      return;
    }

    $('loginForm').addEventListener('submit', async function (event) {
      event.preventDefault();
      var button = $('loginButton');
      $('loginError').textContent = '';
      button.disabled = true;
      button.textContent = 'Kirish...';
      try {
        await api.signIn($('loginEmail').value.trim(), $('loginPassword').value);
        $('loginForm').reset();
        await initApp();
      } catch (error) {
        $('loginError').textContent = error.message;
      } finally {
        button.disabled = false;
        button.textContent = 'Kirish';
      }
    });

    $('logoutButton').addEventListener('click', function () {
      api.signOut();
      showLogin();
    });

    document.querySelectorAll('.side-nav button').forEach(function (button) {
      button.addEventListener('click', function () { setTab(button.getAttribute('data-tab')); });
    });

    $('refreshButton').addEventListener('click', function () {
      if (state.tab === 'content' || state.tab === 'media') loadAll();
      else if (state.tab === 'admins') loadAdmins();
      else if (configs[state.tab]) loadList(state.tab);
    });

    $('addButton').addEventListener('click', function () {
      if (state.tab === 'admins') openAdminModal();
      else if (configs[state.tab]) openModal(state.tab, null);
    });

    $('tab-admins').addEventListener('click', function (event) {
      var button = event.target.closest('button[data-action="delete"]');
      if (!button || !window.confirm('Haqiqatan ham bu adminni o\'chirishni xohlaysizmi?')) return;
      authToken().then(function (token) {
        return api.removeAdmin(button.getAttribute('data-id'), token);
      }).then(function () {
        toast('Admin o\'chirildi.');
        loadAdmins();
      }).catch(function (error) { toast(error.message, true); });
    });

    document.querySelectorAll('#tab-courses, #tab-teachers, #tab-reviews').forEach(function (section) {
      section.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-action]');
        if (!button) return;
        var tab = section.id.replace('tab-', '');
        var config = configs[tab];
        var id = button.getAttribute('data-id');
        if (button.getAttribute('data-action') === 'edit') {
          authToken().then(function (token) {
            return api.list(config.table, token);
          }).then(function (rows) {
            var row = rows.find(function (item) { return String(item.id) === id; });
            if (row) openModal(tab, row);
          }).catch(function (error) { toast(error.message, true); });
        } else {
          if (!window.confirm('Haqiqatan ham o\'chirishni xohlaysizmi?')) return;
          authToken().then(function (token) { return api.remove(config.table, id, token); })
            .then(function () { toast('O\'chirildi.'); loadList(tab); })
            .catch(function (error) { toast(error.message, true); });
        }
      });
    });

    $('modalClose').addEventListener('click', closeModal);
    $('modal').querySelector('.modal-backdrop').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !$('modal').hidden) closeModal();
    });

    $('itemForm').addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!state.editing) return;
      if (state.editing.tab === 'admins') {
        try { await submitAdminForm(); }
        catch (error) { toast(error.message, true); }
        return;
      }
      var tab = state.editing.tab;
      var config = configs[tab];
      var button = $('itemForm').querySelector('button[type="submit"]');
      try {
        var payload = collect($('itemForm'), config.fields);
        button.disabled = true;
        var token = await authToken();
        if (state.editing.id) await api.update(config.table, state.editing.id, payload, token);
        else await api.create(config.table, payload, token);
        closeModal();
        toast('Saqlandi.');
        loadList(tab);
      } catch (error) {
        toast(error.message, true);
      } finally {
        button.disabled = false;
      }
    });

    $('contentForm').addEventListener('submit', async function (event) {
      event.preventDefault();
      var form = $('contentForm');
      var payload = {};
      try {
        contentGroups.forEach(function (group) {
          group.fields.forEach(function (field) {
            var key = field[0];
            var type = field[2];
            var node = form.querySelector('[data-key="' + key + '"]');
            if (!node) return;
            if (type === 'json') {
              try { payload[key] = JSON.parse(node.value); }
              catch (e) { throw new Error(key + ' maydonidagi JSON noto\'g\'ri.'); }
              if (!Array.isArray(payload[key])) throw new Error(key + ' ro\'yxat bo\'lishi kerak.');
            } else {
              payload[key] = node.value.trim();
            }
          });
        });
        var token = await authToken();
        await api.saveContent(payload, token);
        state.content = Object.assign({}, state.content, payload);
        toast('Sayt matnlari saqlandi.');
      } catch (error) {
        toast(error.message, true);
      }
    });

    $('heroFile').addEventListener('change', async function () {
      var file = this.files && this.files[0];
      if (!file) return;
      try {
        var token = await authToken();
        toast('Rasm yuklanmoqda...');
        var url = await api.uploadImage(file, token, 'hero');
        await api.saveContent({ hero_image: url }, token);
        state.content = Object.assign({}, state.content, { hero_image: url });
        renderHeroMedia(state.content);
        toast('Hero rasm saqlandi.');
      } catch (error) {
        toast(error.message, true);
      }
    });

    $('saveHeroUrl').addEventListener('click', function () {
      saveContentValue({ hero_image: $('heroImageUrl').value.trim() });
    });

    $('clearHero').addEventListener('click', function () {
      saveContentValue({ hero_image: '' });
    });

    initApp().catch(function (error) {
      toast(error.message, true);
      showLogin();
    });
  });
})();
