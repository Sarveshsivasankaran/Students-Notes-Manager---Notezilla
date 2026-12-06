const { app } = require('../server');

function normalizeVercelApiUrl(rawUrl) {
    const urlObj = new URL(rawUrl || '/api', 'https://notezilla.local');
    const capturedPath = urlObj.searchParams.get('__vercel_path');

    if (capturedPath !== null) {
        urlObj.searchParams.delete('__vercel_path');
        const cleaned = String(capturedPath).replace(/^\/+/, '');
        const targetPath = cleaned ? `/api/${cleaned}` : '/api';
        return `${targetPath}${urlObj.search}`;
    }

    return rawUrl;
}

const handler = (req, res) => {
    req.url = normalizeVercelApiUrl(req.url);
    return app(req, res);
};

handler.normalizeVercelApiUrl = normalizeVercelApiUrl;
handler.app = app;

module.exports = handler;
