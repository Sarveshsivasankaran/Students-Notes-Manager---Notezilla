const assert = require('assert');
const aiService = require('../ai-service');

async function runTests() {
    const originalFetch = global.fetch;
    const originalEnv = {
        SHADOW_API_BASE_URL: process.env.SHADOW_API_BASE_URL,
        SHADOW_API_MODEL: process.env.SHADOW_API_MODEL,
        SHADOW_API_KEY: process.env.SHADOW_API_KEY,
        OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
        OPENROUTER_MODEL: process.env.OPENROUTER_MODEL,
        GEMINI_API_KEY: process.env.GEMINI_API_KEY
    };

    try {
        process.env.SHADOW_API_BASE_URL = 'https://shadow-api.tail200b02.ts.net/v1';
        process.env.SHADOW_API_MODEL = 'shadow-qwen';
        process.env.SHADOW_API_KEY = 'test-shadow-key';
        process.env.OPENROUTER_API_KEY = 'test-openrouter-key';
        process.env.OPENROUTER_MODEL = 'test-openrouter-model';
        process.env.GEMINI_API_KEY = 'test-gemini-key';

        // 1. Primary Shadow API succeeds
        const calls1 = [];
        global.fetch = async (url, opts) => {
            calls1.push({ url, opts });
            return {
                ok: true,
                json: async () => ({
                    choices: [{ message: { content: 'Hello from Shadow Qwen!' } }]
                })
            };
        };

        const res1 = await aiService.chatWithAadhi('Explain binary search', {}, 'explain', {});
        assert.strictEqual(calls1.length, 1);
        assert.strictEqual(calls1[0].url, 'https://shadow-api.tail200b02.ts.net/v1/chat/completions');
        assert.strictEqual(calls1[0].opts.headers.Authorization, 'Bearer test-shadow-key');
        assert.strictEqual(JSON.parse(calls1[0].opts.body).model, 'shadow-qwen');
        assert.strictEqual(res1.provider, 'shadow-api');
        assert.strictEqual(res1.model, 'shadow-qwen');
        assert.strictEqual(res1.response, 'Hello from Shadow Qwen!');

        // 2. Shadow API fails -> falls back to OpenRouter
        const calls2 = [];
        global.fetch = async (url, opts) => {
            calls2.push(url);
            if (url.includes('shadow-api.tail200b02.ts.net')) {
                return { ok: false, status: 503, text: async () => 'Service Unavailable' };
            }
            return {
                ok: true,
                json: async () => ({
                    choices: [{ message: { content: 'Hello from OpenRouter!' } }]
                })
            };
        };

        const res2 = await aiService.chatWithAadhi('Explain binary search', {}, 'explain', {});
        assert.deepStrictEqual(calls2, [
            'https://shadow-api.tail200b02.ts.net/v1/chat/completions',
            'https://openrouter.ai/api/v1/chat/completions'
        ]);
        assert.strictEqual(res2.provider, 'openrouter');
        assert.strictEqual(res2.model, 'test-openrouter-model');
        assert.strictEqual(res2.response, 'Hello from OpenRouter!');

        // 3. Shadow API & OpenRouter fail -> falls back to Google Gemini
        const calls3 = [];
        global.fetch = async (url) => {
            calls3.push(url);
            if (url.includes('shadow-api.tail200b02.ts.net')) {
                throw new Error('ECONNREFUSED');
            }
            if (url.includes('openrouter.ai')) {
                return { ok: false, status: 429, text: async () => 'Rate limited' };
            }
            return {
                ok: true,
                json: async () => ({
                    candidates: [{ content: { parts: [{ text: 'Hello from Gemini!' }] } }]
                })
            };
        };

        const res3 = await aiService.chatWithAadhi('Explain binary search', {}, 'explain', {});
        assert.strictEqual(calls3.length, 3);
        assert(calls3[2].includes('generativelanguage.googleapis.com'));
        assert.strictEqual(res3.provider, 'google-gemini');
        assert.strictEqual(res3.response, 'Hello from Gemini!');

        console.log('AI service primary + fallback chain tests passed.');
    } finally {
        global.fetch = originalFetch;
        Object.entries(originalEnv).forEach(([k, v]) => {
            if (v === undefined) delete process.env[k];
            else process.env[k] = v;
        });
    }
}

runTests().catch((err) => {
    console.error(err);
    process.exit(1);
});

