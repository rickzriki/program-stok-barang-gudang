import { NextResponse } from 'next/server';
import { redisSet } from '@/lib/db';

// Upload foto sparepart: disimpan base64 di Upstash Redis kunci
// "foto-sparepart:<id>" (nilai JSON {type, data}), disajikan lewat
// /api/foto/<id>. Dipakai oleh kotak "Foto Sparepart" di form
// Tambah/Edit Sparepart. Mengembalikan { ok: true, url }.
export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file !== 'object' || typeof file.type !== 'string' || !file.type.startsWith('image/')) {
      return NextResponse.json({ ok: false, error: 'file harus gambar' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: 'file terlalu besar (maks 5 MB)' }, { status: 400 });
    }
    const ext = (file.type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '') || 'jpg';
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const data = Buffer.from(await file.arrayBuffer()).toString('base64');
    await redisSet(`foto-sparepart:${id}`, JSON.stringify({ type: file.type, data }));
    return NextResponse.json({ ok: true, url: `/api/foto/${id}` });
  } catch (e) {
    return NextResponse.json({ ok: false, error: 'upload gagal' }, { status: 500 });
  }
}
