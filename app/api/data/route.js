import { NextResponse } from 'next/server';
import { readDoc, readDocStrict, writeDoc } from '@/lib/db';
import { mergeDocs } from '@/lib/merge';

export async function GET() {
  const doc = await readDoc();
  return NextResponse.json(doc);
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad json' }, { status: 400 });
  }
  const incoming = {
    items: Array.isArray(body.items) ? body.items : [],
    masuk: Array.isArray(body.masuk) ? body.masuk : [],
    keluar: Array.isArray(body.keluar) ? body.keluar : [],
    // undefined bila klien lama tidak mengirimnya -> grup tersimpan dipertahankan.
    grupList: Array.isArray(body.grupList) ? body.grupList : undefined,
  };
  // Gabungkan dengan dokumen tersimpan: hanya perubahan yang disebut klien
  // (body._merge) yang diterapkan, supaya halaman lama / perangkat lain
  // tidak menimpa data. Bila dokumen tersimpan gagal dibaca, batalkan
  // simpan (jangan menimpa).
  let merged;
  try {
    const serverDoc = await readDocStrict();
    merged = mergeDocs(serverDoc, incoming, body._merge);
  } catch {
    return NextResponse.json({ ok: false, error: 'read failed' }, { status: 500 });
  }
  await writeDoc(merged);
  // Kembalikan dokumen hasil gabungan agar klien bisa menyegarkan tampilannya.
  return NextResponse.json({ ok: true, doc: merged });
}
