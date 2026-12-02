// Point d'entrée de l'API Memoa (fonction serverless Vercel).
// vercel.json redirige toutes les requêtes /api/* vers ce fichier ;
// le routage par chemin est fait dans _lib/app.ts.
import { handle } from './_lib/app.js';

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
