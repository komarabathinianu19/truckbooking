
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { readFileSync } from 'node:fs';

// Local development devices only.
const ALLOWED_IPS = new Set([
  '127.0.0.1',
  '::1',
  '192.168.1.13',
  '192.168.1.123'
]);

// Restrict incoming HTTP requests before proxy authorization.
function localDeviceAccess() {
  return {
    name: 'local-device-access',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {

        const ip = String(
          req.socket.remoteAddress || ''
        ).replace(/^::ffff:/, '');

        if (!ALLOWED_IPS.has(ip)) {
          res.statusCode = 403;

          res.setHeader(
            'Content-Type',
            'application/json'
          );

          res.end(JSON.stringify({
            success: false,
            code: 'ACCESS_DENIED',
            message: 'Device is not permitted.'
          }));

          return;
        }

        next();
      });
    }
  };
}

export default defineConfig(({ command }) => {

  const proxy = {};

  if (command === 'serve') {

    const envFile = fileURLToPath(
      new URL('../backend/.env', import.meta.url)
    );

    const config = Object.fromEntries(
      readFileSync(envFile, 'utf8')
        .split(/\r?\n/)
        .filter(line =>
          /^[A-Za-z_][A-Za-z0-9_]*=/.test(line)
        )
        .map(line => {

          const index = line.indexOf('=');

          return [
            line.slice(0, index),
            line.slice(index + 1).trim()
          ];

        })
    );

    const token = config.AADHAAR_TESTER_TOKEN;

    if (!token || token.length < 32) {
      throw new Error(
        'Backend development credentials are missing.'
      );
    }

    proxy['/aadhaar-local'] = {

      target: 'http://127.0.0.1:8087',

      changeOrigin: true,

      rewrite: path =>
        path.replace(
          /^\/aadhaar-local/,
          '/api/v1/identity/aadhaar'
        ),

      configure: proxyServer => {

        proxyServer.on('proxyReq', proxyReq => {

          proxyReq.setHeader(
            'Authorization',
            `Bearer ${token}`
          );

        });

      }

    };

    // Login OTP (Twilio Verify) goes to the backend through the dev server, so the browser stays same-origin.
    proxy['/api'] = {
      target: 'http://127.0.0.1:8087',
      changeOrigin: true,
      configure: proxyServer => {
        proxyServer.on('proxyReq', proxyReq => {
          proxyReq.removeHeader('origin');
        });
      }
    };

  }

  return {

    plugins: [
      react(),
      localDeviceAccess()
    ],

    resolve: {
      alias: {
        '@': fileURLToPath(
          new URL('./src/marketing', import.meta.url)
        )
      }
    },

    server: {

      host: '0.0.0.0',

      port: 5173,

      strictPort: true,

      proxy

    }

  };

});
