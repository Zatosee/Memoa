// Petits outils HTTP : erreurs, réponses JSON et routeur par chemin.

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

export const noContent = () => new Response(null, { status: 204 });

export const errorResponse = (e: HttpError) => json({ error: { code: e.code, message: e.message } }, e.status);

export interface Ctx {
  request: Request;
  url: URL;
  /** Segments dynamiques du chemin (`:id`, `:jeton`). */
  params: Record<string, string>;
}

export type Handler = (ctx: Ctx) => Promise<Response>;
export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface Route {
  method: Method;
  segments: string[];
  handler: Handler;
}

export class Router {
  private routes: Route[] = [];

  add(method: Method, path: string, handler: Handler) {
    this.routes.push({ method, segments: split(path), handler });
    return this;
  }
  get = (path: string, h: Handler) => this.add('GET', path, h);
  post = (path: string, h: Handler) => this.add('POST', path, h);
  put = (path: string, h: Handler) => this.add('PUT', path, h);
  patch = (path: string, h: Handler) => this.add('PATCH', path, h);
  delete = (path: string, h: Handler) => this.add('DELETE', path, h);

  /** Trouve la route ; 404 si le chemin est inconnu, 405 si seule la méthode ne correspond pas. */
  match(method: string, pathname: string): { handler: Handler; params: Record<string, string> } {
    const parts = split(pathname);
    let cheminConnu = false;
    for (const route of this.routes) {
      const params = matchSegments(route.segments, parts);
      if (!params) continue;
      if (route.method === method) return { handler: route.handler, params };
      cheminConnu = true;
    }
    if (cheminConnu) throw new HttpError(405, 'methode_non_autorisee', `Méthode ${method} non autorisée sur cette route.`);
    throw new HttpError(404, 'route_inconnue', 'Route inconnue.');
  }
}

const split = (path: string) => path.split('/').filter(Boolean);

function matchSegments(pattern: string[], parts: string[]): Record<string, string> | null {
  if (pattern.length !== parts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i].startsWith(':')) {
      try {
        params[pattern[i].slice(1)] = decodeURIComponent(parts[i]);
      } catch {
        return null;
      }
    } else if (pattern[i] !== parts[i]) return null;
  }
  return params;
}

/** Lit le corps JSON de la requête (un objet est attendu). */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, 'json_invalide', 'Le corps de la requête doit être du JSON valide.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'json_invalide', 'Le corps de la requête doit être un objet JSON.');
  }
  return body as Record<string, unknown>;
}
