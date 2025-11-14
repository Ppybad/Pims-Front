const PROXY_CONFIG = {
  "/PIMS": {
    "target": "http://localhost:8084",
    "secure": false,
    "changeOrigin": false,
    "logLevel": "debug",
    "cookieDomainRewrite": "localhost",
    "cookiePathRewrite": "/",
    "onProxyReq": function(proxyReq, req, res) {
      // Asegurar que las cookies se mantengan
      if (req.headers.cookie) {
        proxyReq.setHeader('Cookie', req.headers.cookie);
      }
      // Solo agregar headers si no están presentes (evitar duplicados)
      if (!req.headers['x-requested-with']) {
        proxyReq.setHeader('X-Requested-With', 'XMLHttpRequest');
      }
      if (!req.headers['connection']) {
        proxyReq.setHeader('Connection', 'keep-alive');
      }
    },
    "onProxyRes": function(proxyRes, req, res) {
      // Asegurar que las cookies del backend se mantengan
      if (proxyRes.headers['set-cookie']) {
        proxyRes.headers['set-cookie'] = proxyRes.headers['set-cookie'].map(cookie => {
          return cookie.replace(/Domain=[^;]+;?\s?/i, 'Domain=localhost; ');
        });
      }
    }
  }
};

module.exports = PROXY_CONFIG;