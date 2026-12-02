import { defineConfig, loadEnv, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import tailwindcss from '@tailwindcss/vite';

/**
 * Sert l'API (dossier /api) pendant `npm run dev`, sans passer par `vercel dev`.
 * En production, c'est Vercel qui exécute api/index.ts comme fonction serverless.
 */
function memoaApi(): Plugin {
  return {
    name: 'memoa-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !/^\/api(\/|\?|$)/.test(req.url)) return next();
        try {
          const { handle } = (await server.ssrLoadModule('/api/_lib/app.ts')) as { handle: (r: Request) => Promise<Response> };

          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const headers = new Headers();
          for (const [nom, valeur] of Object.entries(req.headers)) {
            if (valeur !== undefined) headers.set(nom, Array.isArray(valeur) ? valeur.join(', ') : valeur);
          }
          const method = req.method ?? 'GET';
          const avecCorps = method !== 'GET' && method !== 'HEAD' && chunks.length > 0;
          const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url}`, {
            method,
            headers,
            body: avecCorps ? Buffer.concat(chunks) : undefined,
          });

          const response = await handle(request);
          res.statusCode = response.status;
          response.headers.forEach((valeur, nom) => res.setHeader(nom, valeur));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          server.ssrFixStacktrace(e as Error);
          next(e);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Rend les variables de .env visibles par l'API en local (process.env), sans écraser l'existant.
  const env = loadEnv(mode, process.cwd(), '');
  for (const [nom, valeur] of Object.entries(env)) process.env[nom] ??= valeur;

  return { plugins: [preact(), tailwindcss(), memoaApi()] };
});
