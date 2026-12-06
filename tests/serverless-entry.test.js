const assert = require('assert');
require('dotenv').config();

if (!process.env.SUPABASE_URL) process.env.SUPABASE_URL = 'https://example.supabase.co';
if (!process.env.SUPABASE_ANON_KEY) process.env.SUPABASE_ANON_KEY = 'test-anon-key';
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'test-jwt-secret';

const handler = require('../api/index');
assert.strictEqual(typeof handler, 'function', 'api/index.js should export a request handler function');
assert.strictEqual(typeof handler.app, 'function', 'handler.app should expose the Express application');
assert.strictEqual(typeof handler.app.listen, 'function', 'handler.app should be an Express instance');

assert.strictEqual(
    handler.normalizeVercelApiUrl('/api?__vercel_path=health'),
    '/api/health'
);
assert.strictEqual(
    handler.normalizeVercelApiUrl('/api?__vercel_path=subjects%2Fe0a349d5%2Fcurriculum&stream=autonomous_2023'),
    '/api/subjects/e0a349d5/curriculum?stream=autonomous_2023'
);
assert.strictEqual(
    handler.normalizeVercelApiUrl('/api/auth/login?redirect=dashboard'),
    '/api/auth/login?redirect=dashboard'
);

const { server } = require('../server');
assert.strictEqual(server.listening, false, 'Importing server.js must not bind a TCP port automatically');

console.log('Serverless entrypoint export tests passed.');
