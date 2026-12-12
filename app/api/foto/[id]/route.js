import { NextResponse } from 'next/server';
import { redisGet } from '@/lib/db';

// Sajikan foto sparepart yang disimpan base64 di Redis oleh /api/upload.
export async function GET(req, { params }) {
  try {
    const raw = await redisGet(`foto-sparepart:${params.id}`);
    if (!raw) {
      return NextResponse.json({ ok: false, error: 'foto tidak ditemukan' }, { status: 404 });
    }
    const foto = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!foto || typeof foto.data !== 'string') {
      return NextResponse.json({ ok: false, error: 'foto tidak ditemukan' }, { status: 404 });
    }
    const bytes = Buffer.from(foto.data, 'base64');
    return new Response(bytes, {
      headers: {
        'Content-Type': typeof foto.type === 'string' && foto.type.startsWith('image/') ? foto.type : 'application/octet-stream',
        'Content-Length': String(bytes.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: 'gagal membaca foto' }, { status: 500 });
  }
}
