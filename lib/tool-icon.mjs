import { callGemini } from './project-analysis.mjs';

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
const reply = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' }
});
const requests = new Map();

function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const expected = process.env.VERCEL_ENV === 'preview' ? new URL(request.url).origin : process.env.SITE_ORIGIN || new URL(request.url).origin;
    return new URL(origin).origin === new URL(expected).origin;
  } catch { return false; }
}

async function authenticate(request) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  const ownerId = process.env.STUDIO_OWNER_USER_ID?.trim();
  const ownerEmail = process.env.STUDIO_OWNER_EMAIL?.trim().toLowerCase();
  if (!url || !key || (!ownerId && !ownerEmail)) return { error: 'AI icon suggestions are not configured for this Studio.', status: 503 };
  const bearer = request.headers.get('authorization') || '';
  if (!/^Bearer\s+\S+$/i.test(bearer) || bearer.length > 6000) return { error: 'Sign in to Portfolio Studio to suggest an icon.', status: 401 };
  let response;
  try {
    response = await fetch(`${url.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { apikey: key, authorization: bearer },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000)
    });
  } catch { return { error: 'Could not verify your Studio session. Please retry.', status: 503 }; }
  if (!response.ok) return { error: 'Your Studio session expired. Sign in again.', status: 401 };
  const user = await response.json().catch(() => null);
  if (!user?.id || !user?.email || !user.email_confirmed_at || (ownerId && user.id !== ownerId) || (ownerEmail && user.email.toLowerCase() !== ownerEmail)) {
    return { error: 'Only the confirmed portfolio owner may request icon suggestions.', status: 403 };
  }
  return { user };
}

function rateLimited(userId) {
  const now = Date.now();
  for (const [id, record] of requests) if (record.until <= now) requests.delete(id);
  const record = requests.get(userId);
  if (!record || record.until <= now) { requests.set(userId, { until: now + 60 * 60 * 1000, count: 1 }); return false; }
  record.count += 1;
  return record.count > 50;
}

const schema = {
  type: 'object',
  properties: { iconId: { type: 'string', description: 'One exact icon identifier from the provided catalog, or an empty string when no exact official product logo is present.' } },
  required: ['iconId'],
  additionalProperties: false
};
const ICON_ID = /^(?:logos|simple-icons|devicon|fa7-brands):[a-z0-9][a-z0-9-]{0,80}$/;

export async function handleToolIcon(request) {
  if (request.method !== 'POST') return reply({ error: 'Method not allowed.' }, 405);
  if (!sameOrigin(request)) return reply({ error: 'Invalid request origin.' }, 403);
  const auth = await authenticate(request);
  if (auth.error) return reply({ error: auth.error }, auth.status);
  if (rateLimited(auth.user.id)) return reply({ error: 'The hourly icon suggestion limit has been reached. You can enter an icon ID manually.', status: 429 });

  let body;
  try { body = await request.json(); } catch { return reply({ error: 'Enter a tool name to suggest an icon.' }, 400); }
  const toolName = typeof body?.toolName === 'string' ? body.toolName.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 100) : '';
  if (!toolName) return reply({ error: 'Enter a tool name to suggest an icon.' }, 400);
  if (!process.env.GEMINI_API_KEY) return reply({ error: 'Gemini is not configured. You can enter an icon ID manually.' }, 503);

  const catalogUrl = new URL('https://api.iconify.design/search');
  catalogUrl.searchParams.set('query', toolName);
  catalogUrl.searchParams.set('prefixes', 'logos,simple-icons,devicon,fa7-brands');
  catalogUrl.searchParams.set('limit', '18');
  let catalog;
  try {
    const response = await fetch(catalogUrl, { cache: 'no-store', signal: AbortSignal.timeout(6500) });
    if (!response.ok) throw new Error('catalog');
    catalog = await response.json();
  } catch { return reply({ error: 'The official icon catalog could not be reached. Try again or enter an icon ID manually.' }, 502); }
  const candidates = Array.isArray(catalog?.icons)
    ? [...new Set(catalog.icons.map(value => typeof value === 'string' ? value : '').filter(value => ICON_ID.test(value)))].slice(0, 18)
    : [];
  if (!candidates.length) return reply({ iconId: '', message: 'No matching official product icon was found. Generic terms such as SQL can use a database platform name (for example PostgreSQL or SQL Server).' });

  const prompt = [
    `The owner typed this software/tool name: "${toolName}".`,
    'Choose only the exact official product or vendor logo from this Iconify catalog list. Do not substitute a similar product, parent company, language, or competitor.',
    'For ChatGPT, OpenAI is acceptable only when the catalog has no ChatGPT product icon. For generic SQL, return an empty iconId because SQL is a language/category, not one vendor product.',
    'If no candidate clearly represents the named product, return an empty string.',
    `Catalog candidates: ${candidates.join(', ')}`
  ].join('\n');
  let result;
  try { result = await callGemini([{ text: prompt }], schema, MODEL, Date.now() + 13000); }
  catch { return reply({ error: 'AI could not identify an exact logo. Try again or enter an icon ID manually.' }, 503); }
  const iconId = typeof result?.iconId === 'string' && ICON_ID.test(result.iconId) && candidates.includes(result.iconId) ? result.iconId : '';
  return reply(iconId ? { iconId, source: 'Iconify brand catalog' } : {
    iconId: '',
    message: 'No exact official product icon was found. For SQL, choose its platform, such as PostgreSQL, MySQL, or SQL Server.'
  });
}
