import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Sincroniza ../my-first-game (incluyendo game.js y data/balance.json)
 * hacia public/my-first-game/ y hacia dist/my-first-game/, sin pisar el
 * index.html generado por Astro desde src/pages/my-first-game/index.astro.
 */
function syncGameAssets(targetDir, cleanDuplicatePublicIndex = false) {
  const sourceDir = path.resolve(__dirname, '../my-first-game');
  if (!fs.existsSync(sourceDir)) return;

  fs.mkdirSync(targetDir, { recursive: true });

  // Solo en public/ eliminamos index.html para evitar colisión de ruta con src/pages/my-first-game/index.astro
  if (cleanDuplicatePublicIndex) {
    const publicIndex = path.join(targetDir, 'index.html');
    if (fs.existsSync(publicIndex)) {
      try {
        fs.unlinkSync(publicIndex);
      } catch {
        // Ignorar si no se puede eliminar
      }
    }
  }

  // Limpiar data/ en destino antes de copiar para reflejar borrados o renombrados (p. ej. pruebas de fallback)
  const targetDataDir = path.join(targetDir, 'data');
  if (fs.existsSync(targetDataDir)) {
    fs.rmSync(targetDataDir, { recursive: true, force: true });
  }

  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'index.html') continue;
    const srcPath = path.join(sourceDir, entry.name);
    const destPath = path.join(targetDir, entry.name);
    if (entry.isDirectory()) {
      fs.cpSync(srcPath, destPath, { recursive: true, force: true });
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function neonKombatGameSyncIntegration() {
  const publicGameDir = path.resolve(__dirname, './public/my-first-game');

  return {
    name: 'neon-kombat-game-sync',
    hooks: {
      'astro:config:setup': () => {
        syncGameAssets(publicGameDir, true);
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (!req.url) return next();
          const [pathname, query = ''] = req.url.split('?');
          const qs = query ? `?${query}` : '';

          if (pathname === '/my-first-game' || pathname === '/my-first-game/') {
            res.writeHead(302, { Location: `/rocha-jahir-jueg-gr3/my-first-game/${qs}` });
            res.end();
            return;
          }
          if (pathname === '/rocha-jahir-jueg-gr3/my-first-game') {
            res.writeHead(302, { Location: `/rocha-jahir-jueg-gr3/my-first-game/${qs}` });
            res.end();
            return;
          }
          if (pathname === '/rocha-jahir-jueg-gr3/my-first-game/index.html') {
            res.writeHead(302, { Location: `/rocha-jahir-jueg-gr3/my-first-game/${qs}` });
            res.end();
            return;
          }

          // Re-sincronizar game.js y data/ en cada petición de desarrollo al juego
          if (pathname.startsWith('/rocha-jahir-jueg-gr3/my-first-game/')) {
            syncGameAssets(publicGameDir, true);
          }
          next();
        });
      },
      'astro:build:done': ({ dir }) => {
        const distPath = fileURLToPath(dir);
        const distGameDir = path.join(distPath, 'my-first-game');
        syncGameAssets(distGameDir, false);
      },
    },
  };
}

export default defineConfig({
  site: 'https://2026b-sof-jueg-gr3.github.io',
  base: '/rocha-jahir-jueg-gr3',
  trailingSlash: 'ignore',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [neonKombatGameSyncIntegration()],
});
