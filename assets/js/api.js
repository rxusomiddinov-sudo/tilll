(function () {
  var config = window.APP_CONFIG || {};
  var SESSION_KEY = 'tt_admin_session';

  function configured() {
    return Boolean(config.supabaseUrl && config.supabaseAnonKey);
  }

  function base() {
    return String(config.supabaseUrl || '').replace(/\/+$/, '');
  }

  function errorText(payload, fallback) {
    if (!payload) return fallback;
    if (typeof payload === 'string') return payload;
    return payload.message || payload.msg || payload.error_description || fallback;
  }

  async function parse(response) {
    var text = await response.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!response.ok) throw new Error(errorText(data, 'So\'rov xatoligi: ' + response.status));
    return data;
  }

  function authHeaders(token) {
    return {
      apikey: config.supabaseAnonKey,
      Authorization: 'Bearer ' + (token || config.supabaseAnonKey)
    };
  }

  async function request(path, options, token) {
    if (!configured()) throw new Error('Supabase kalitlari kiritilmagan.');
    var headers = Object.assign(authHeaders(token), (options && options.headers) || {});
    return parse(await fetch(base() + path, Object.assign({}, options, { headers: headers })));
  }

  async function ownRequest(path, options, token) {
    if (!configured()) throw new Error('Supabase kalitlari kiritilmagan.');
    var headers = Object.assign({
      Authorization: 'Bearer ' + (token || ''),
      'Content-Type': 'application/json'
    }, (options && options.headers) || {});
    return parse(await fetch(path, Object.assign({}, options, { headers: headers })));
  }

  function session() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    catch (e) { return null; }
  }

  function saveSession(value) {
    if (value) localStorage.setItem(SESSION_KEY, JSON.stringify(value));
    else localStorage.removeItem(SESSION_KEY);
  }

  async function tokenRequest(body) {
    if (!configured()) throw new Error('Supabase kalitlari kiritilmagan.');
    return parse(await fetch(base() + '/auth/v1/token?grant_type=' + body.grant_type, {
      method: 'POST',
      headers: { apikey: config.supabaseAnonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }));
  }

  async function signIn(email, password) {
    var data = await tokenRequest({ grant_type: 'password', email: email, password: password });
    saveSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + Math.max(60, (data.expires_in || 3600) - 120) * 1000
    });
    return data;
  }

  function signOut() {
    saveSession(null);
  }

  async function accessToken() {
    var current = session();
    if (!current) return null;
    if (current.expires_at && Date.now() < current.expires_at) return current.access_token;
    if (!current.refresh_token) { signOut(); return null; }
    try {
      var data = await tokenRequest({ grant_type: 'refresh_token', refresh_token: current.refresh_token });
      saveSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token || current.refresh_token,
        expires_at: Date.now() + Math.max(60, (data.expires_in || 3600) - 120) * 1000
      });
      return data.access_token;
    } catch (e) {
      signOut();
      return null;
    }
  }

  function list(table, token, order) {
    var column = order || 'sort_order.asc';
    return request('/rest/v1/' + table + '?select=*&order=' + encodeURIComponent(column), null, token);
  }

  function create(table, payload, token) {
    return request('/rest/v1/' + table, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(payload)
    }, token);
  }

  function update(table, id, payload, token) {
    return request('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(payload)
    }, token);
  }

  function remove(table, id, token) {
    return request('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { Prefer: 'return=minimal' }
    }, token);
  }

  function getContent(token) {
    return request('/rest/v1/site_content?select=*&id=eq.main', null, token);
  }

  function saveContent(payload, token) {
    return request('/rest/v1/site_content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(Object.assign({ id: 'main' }, payload))
    }, token);
  }

  function currentRole(token) {
    return request('/rest/v1/rpc/current_admin_role', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
    }, token);
  }

  function listAdmins(token) {
    return ownRequest('/api/admins', null, token);
  }

  function createAdmin(payload, token) {
    return ownRequest('/api/admins', {
      method: 'POST', body: JSON.stringify(payload)
    }, token);
  }

  function removeAdmin(userId, token) {
    return ownRequest('/api/admins?user_id=' + encodeURIComponent(userId), { method: 'DELETE' }, token);
  }

  function publicUrl(path) {
    return base() + '/storage/v1/object/public/' + config.storageBucket + '/' +
      String(path).split('/').map(encodeURIComponent).join('/');
  }

  async function uploadImage(file, token, folder) {
    if (!configured()) throw new Error('Supabase kalitlari kiritilmagan.');
    var clean = String(file.name || 'image').replace(/[^a-zA-Z0-9._-]/g, '-');
    var name = (folder || 'images') + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '-' + clean;
    await parse(await fetch(base() + '/storage/v1/object/' + config.storageBucket + '/' + name, {
      method: 'POST',
      headers: {
        apikey: config.supabaseAnonKey,
        Authorization: 'Bearer ' + token,
        'Content-Type': file.type || 'application/octet-stream',
        'x-upsert': 'true'
      },
      body: file
    }));
    return publicUrl(name);
  }

  window.TurkTili = window.TurkTili || {};
  window.TurkTili.api = {
    configured: configured,
    signIn: signIn,
    signOut: signOut,
    accessToken: accessToken,
    list: list,
    create: create,
    update: update,
    remove: remove,
    getContent: getContent,
    saveContent: saveContent,
    currentRole: currentRole,
    listAdmins: listAdmins,
    createAdmin: createAdmin,
    removeAdmin: removeAdmin,
    uploadImage: uploadImage,
    publicUrl: publicUrl
  };
})();
