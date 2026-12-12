// Penyimpanan di Upstash Redis lewat REST API (fetch biasa, tanpa dependensi).
// Env var dari integrasi Upstash di Vercel: KV_REST_API_URL + KV_REST_API_TOKEN
// (cadangan: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).

const KEY = 'stok-gudang:data';

function redisConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return { url, token };
}

// Baca nilai string dari Redis; null bila kunci kosong / error.
export async function redisGet(key) {
  const { url, token } = redisConfig();
  if (!url || !token) return null;
  const res = await fetch(`${url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('redis get failed');
  const body = await res.json();
  return body && body.result != null ? body.result : null;
}

// Tulis nilai string ke Redis; lempar error bila gagal supaya API menjawab 500.
export async function redisSet(key, value) {
  const { url, token } = redisConfig();
  if (!url || !token) throw new Error('redis env belum terpasang');
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', key, value]),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('redis set failed');
  const body = await res.json().catch(() => null);
  if (body && body.error) throw new Error('redis set failed');
}

export async function readDoc() {
  try {
    const raw = await redisGet(KEY);
    if (!raw) return { items: [], masuk: [], keluar: [] };
    const doc = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return {
      items: Array.isArray(doc.items) ? doc.items : [],
      masuk: Array.isArray(doc.masuk) ? doc.masuk : [],
      keluar: Array.isArray(doc.keluar) ? doc.keluar : [],
    };
  } catch {
    return { items: [], masuk: [], keluar: [] };
  }
}

export async function writeDoc(doc) {
  const clean = {
    items: Array.isArray(doc.items) ? doc.items : [],
    masuk: Array.isArray(doc.masuk) ? doc.masuk : [],
    keluar: Array.isArray(doc.keluar) ? doc.keluar : [],
  };
  await redisSet(KEY, JSON.stringify(clean));
}
