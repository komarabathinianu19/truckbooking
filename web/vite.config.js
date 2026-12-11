
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// Allow localhost and all devices
// on the trusted office LAN subnet.

function isAllowedIP(address) {

  const ip = String(address || '')
    .replace(/^::ffff:/, '');

  // Allow localhost.
  if (
    ip === '127.0.0.1' ||
    ip === '::1'
  ) {
    return true;
  }

  // Allow devices on 192.168.1.0/24.
  const parts = ip.split('.');

  if (parts.length !== 4) {
    return false;
  }

  const valid = parts.every(part =>
    /^\d{1,3}$/.test(part) &&
    Number(part) >= 0 &&
    Number(part) <= 255
  );

  if (!valid) {
    return false;
  }

  return (
    Number(parts[0]) === 192 &&
    Number(parts[1]) === 168 &&
    Number(parts[2]) === 1 &&
    Number(parts[3]) >= 1 &&
    Number(parts[3]) <= 254
  );
}

const BACKEND_URL =
  'http://127.0.0.1:8087';

// Restrict incoming requests to the local network.

function localDeviceAccess() {

  return {

    name: 'local-device-access',

    configureServer(server) {

      server.middlewares.use((req, res, next) => {

        const ip =
          req.socket.remoteAddress || '';

        if (!isAllowedIP(ip)) {

          res.statusCode = 403;

          res.setHeader(
            'Content-Type',
            'application/json; charset=utf-8'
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

// Preserve individual customer JWT headers.
// Never inject a shared authentication token.

function backendProxy(prefix, backendPath) {

  return {

    target: BACKEND_URL,

    changeOrigin: true,

    rewrite: path =>
      path.replace(prefix, backendPath),

    timeout: 30000,

    proxyTimeout: 30000,

    configure: proxyServer => {

      proxyServer.on('proxyReq', (proxyReq, req) => {

        // Remove untrusted client-supplied forwarding headers.
        proxyReq.removeHeader('X-Forwarded-For');
        proxyReq.removeHeader('X-Real-IP');
        proxyReq.removeHeader('Forwarded');
        proxyReq.removeHeader('X-TruckHive-Client-IP');

        // Forward the actual socket IP address.
        const clientIP = String(
          req.socket.remoteAddress || ''
        ).replace(/^::ffff:/, '');

        if (isAllowedIP(clientIP)) {
          proxyReq.setHeader(
            'X-TruckHive-Client-IP',
            clientIP
          );
        }
      });
    }
  };
}

export default defineConfig(({ command }) => {

  const proxy = {};

  if (command === 'serve') {

    // Customer registration and authentication.

    proxy['^/auth-local(?:/|$)'] = backendProxy(

      /^\/auth-local/,

      '/api/v1/auth'
    );

    // Individual customer Aadhaar verification.

    proxy['^/aadhaar-local(?:/|$)'] = backendProxy(

      /^\/aadhaar-local/,

      '/api/v1/identity/aadhaar'
    );
  }

  return {

    plugins: [

      react(),

      localDeviceAccess()
    ],

    // Preserve existing static website imports.

    resolve: {

      alias: {

        '@': fileURLToPath(

          new URL(
            './src/marketing',
            import.meta.url
          )
        )
      }
    },

    server: {

      host: '0.0.0.0',

      port: 5173,

      strictPort: true,

      // Protect private project files.

      fs: {

        strict: true,

        allow: [

          fileURLToPath(

            new URL('./', import.meta.url)
          )
        ],

        deny: [

          '.env',

          '.env.*',

          '*.{crt,pem,key}',

          '**/.git/**',

          '**/backend/**',

          '**/*.bak',

          '**/*.sql'
        ]
      },

      proxy
    }
  };
});
