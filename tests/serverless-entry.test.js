const assert = require('assert');
require('dotenv').config();

if (!process.env.SUPABASE_URL) process.env.SUPABASE_URL = 'https://example.supabase.co';
if (!process.env.SUPABASE_ANON_KEY) process.env.SUPABASE_ANON_KEY = 'test-anon-key';
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'test-jwt-secret';

const app = require('../api/index');
assert.strictEqual(typeof app, 'function', 'api/index.js should export the Express app handler');
assert.strictEqual(typeof app.listen, 'function', 'Exported handler should be an Express application');

const { server } = require('../server');
assert.strictEqual(server.listening, false, 'Importing server.js must not bind a TCP port automatically');

console.log('Serverless entrypoint export tests passed.');
