const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const buildScript = path.join(projectRoot, 'scripts', 'build-frontend.js');
const runtimeConfigDist = path.join(projectRoot, '.dist', 'runtime-config.js');

function runBuild(envOverrides = {}) {
    const cleanEnv = { ...process.env };
    delete cleanEnv.VERCEL;
    delete cleanEnv.BACKEND_URL;
    delete cleanEnv.API_BASE_URL;
    delete cleanEnv.API_URL;
    Object.assign(cleanEnv, envOverrides);

    return execFileSync(process.execPath, [buildScript], {
        cwd: projectRoot,
        env: cleanEnv,
        encoding: 'utf8',
        stdio: 'pipe'
    });
}

// 1. VERCEL=1 with no BACKEND_URL builds cleanly using same-origin /api
const noUrlOut = runBuild({ VERCEL: '1' });
assert(noUrlOut.includes('Static frontend built in .dist'), 'Expected .dist build success output');
assert(noUrlOut.includes('Backend origin: same-origin (/api)'), 'Expected same-origin fallback log');
const fallbackRuntime = fs.readFileSync(runtimeConfigDist, 'utf8');
assert(fallbackRuntime.includes('__NOTEZILLA_BACKEND_URL__'), 'Expected fallback placeholder in runtime-config.js');

// 2. VERCEL=1 with bare hostname injects https:// and strips trailing slash
const withHostOut = runBuild({ VERCEL: '1', BACKEND_URL: 'api.notezilla.example.com/' });
assert(withHostOut.includes('Backend origin: https://api.notezilla.example.com'));
const injectedRuntime = fs.readFileSync(runtimeConfigDist, 'utf8');
assert(injectedRuntime.includes('https://api.notezilla.example.com'));

// 3. Invalid insecure public HTTP backend URL still rejects loudly
assert.throws(
    () => runBuild({ VERCEL: '1', BACKEND_URL: 'http://example.com' }),
    /BACKEND_URL must be a public HTTPS URL/
);

// Restore clean default .dist build
runBuild();

console.log('Frontend build and Vercel same-origin tests passed.');
