var SUPABASE_URL = String(process.env.SUPABASE_URL || 'https://ejtrlycrkwkjishqiqvc.supabase.co').replace(/\/+$/, '');
var ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable___LDSZUXznZjyfk_8rXwAA_5hDh7PGQ';
var SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function failure(message, status) {
  var error = new Error(message);
  error.status = status || 400;
  return error;
}

async function call(path, options, apikey, bearer) {
  var settings = options || {};
  var response = await fetch(SUPABASE_URL + path, Object.assign({}, settings, {
    headers: Object.assign({
      apikey: apikey,
      Authorization: 'Bearer ' + (bearer || apikey),
      'Content-Type': 'application/json'
    }, settings.headers || {})
  }));
  var text = await response.text();
  var data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!response.ok) {
    var message = data && (data.message || data.msg || data.error_description);
    throw failure(message || ('So\'rov xatoligi: ' + response.status), response.status);
  }
  return data;
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    var raw = '';
    req.on('data', function (chunk) { raw += chunk; });
    req.on('end', function () {
      if (raw.length > 100000) { reject(failure('So\'rov juda katta.', 413)); return; }
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { reject(failure('Noto\'g\'ri so\'rov formati.')); }
    });
    req.on('error', reject);
  });
}

async function verifySuperadmin(req) {
  if (!SERVICE_KEY) throw failure('Serverda SUPABASE_SERVICE_ROLE_KEY sozlanmagan.', 500);
  var header = String(req.headers.authorization || '');
  var token = header.indexOf('Bearer ') === 0 ? header.slice(7).trim() : '';
  if (!token) throw failure('Tizimga qaytadan kiring.', 401);
  var user = await call('/auth/v1/user', { method: 'GET' }, ANON_KEY, token);
  var rows = await call('/rest/v1/admin_users?select=role&user_id=eq.' + encodeURIComponent(user.id) +
    '&role=eq.superadmin&limit=1', { method: 'GET' }, SERVICE_KEY);
  if (!rows || !rows.length) throw failure('Faqat superadmin adminlarni boshqara oladi.', 403);
  return user;
}

async function createAdmin(req, res, viewer) {
  var payload = await readBody(req);
  var email = String(payload.email || '').trim().toLowerCase();
  var password = String(payload.password || '');
  var role = payload.role === 'superadmin' ? 'superadmin' : 'admin';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw failure('To\'g\'ri email kiriting.');
  if (password.length < 6) throw failure('Parol kamida 6 belgidan iborat bo\'lishi kerak.');
  var created = await call('/auth/v1/admin/users', {
    method: 'POST',
    body: JSON.stringify({ email: email, password: password, email_confirm: true })
  }, SERVICE_KEY);
  try {
    await call('/rest/v1/admin_users', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ user_id: created.id, email: email, role: role })
    }, SERVICE_KEY);
  } catch (error) {
    await call('/auth/v1/admin/users/' + encodeURIComponent(created.id), { method: 'DELETE' }, SERVICE_KEY)
      .catch(function () { return null; });
    throw error;
  }
  send(res, 200, { id: created.id, email: email, role: role, viewer_id: viewer.id });
}

async function listAdmins(res, viewer) {
  var rows = await call('/rest/v1/admin_users?select=user_id,email,role,created_at&order=created_at.asc',
    { method: 'GET' }, SERVICE_KEY);
  send(res, 200, { admins: rows || [], viewer_id: viewer.id });
}

async function removeAdmin(req, res, viewer) {
  var query = new URL(String(req.url || ''), 'http://localhost').searchParams;
  var userId = query.get('user_id');
  if (!userId) userId = String((await readBody(req)).user_id || '');
  if (!userId) throw failure('Admin tanlanmadi.');
  if (userId === viewer.id) throw failure('O\'zingizni o\'chira olmaysiz.');
  var target = await call('/rest/v1/admin_users?select=role&user_id=eq.' + encodeURIComponent(userId) + '&limit=1',
    { method: 'GET' }, SERVICE_KEY);
  if (!target || !target.length) throw failure('Admin topilmadi.', 404);
  if (target[0].role === 'superadmin') {
    var supers = await call('/rest/v1/admin_users?select=user_id&role=eq.superadmin',
      { method: 'GET' }, SERVICE_KEY);
    if (!supers || supers.length <= 1) throw failure('Oxirgi superadminni o\'chirib bo\'lmaydi.');
  }
  await call('/rest/v1/admin_users?user_id=eq.' + encodeURIComponent(userId), {
    method: 'DELETE', headers: { Prefer: 'return=minimal' }
  }, SERVICE_KEY);
  await call('/auth/v1/admin/users/' + encodeURIComponent(userId), { method: 'DELETE' }, SERVICE_KEY);
  send(res, 200, { ok: true });
}

module.exports = async function (req, res) {
  try {
    var viewer = await verifySuperadmin(req);
    var method = String(req.method || 'GET').toUpperCase();
    if (method === 'POST') await createAdmin(req, res, viewer);
    else if (method === 'DELETE') await removeAdmin(req, res, viewer);
    else if (method === 'GET') await listAdmins(res, viewer);
    else throw failure('Bu usul qo\'llab-quvvatlanmaydi.', 405);
  } catch (error) {
    send(res, error.status || 500, { error: error.message || 'Server xatoligi.' });
  }
};
