module.exports = async function (req, res) {
  var config = {
    supabaseUrl: process.env.SUPABASE_URL || 'https://ejtrlycrkwkjishqiqvc.supabase.co',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable___LDSZUXznZjyfk_8rXwAA_5hDh7PGQ',
    storageBucket: 'media'
  };
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.end('window.APP_CONFIG = ' + JSON.stringify(config) + ';\n');
};
