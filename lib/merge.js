// Penggabungan dokumen saat menyimpan (perbaikan 14 Des 2026).
//
// Masalah lama: setiap perangkat mengirim SELURUH dokumen dari halaman yang
// sedang dibuka. Kalau halaman sudah terbuka lama atau dua orang menyimpan
// berdekatan, simpanan terakhir menimpa simpanan sebelumnya — barang/entri
// orang lain hilang atau angka stok kembali ke nilai lama tanpa pesan error.
//
// Sekarang klien mengirim daftar id yang benar-benar diubah/dihapus
// (body._merge), dan server hanya menerapkan perubahan itu ke dokumen
// tersimpan:
// - id yang diubah pengirim (termasuk barang/entri baru) diterapkan;
// - id yang dihapus pengirim dihapus;
// - selebihnya mengikuti server, jadi salinan basi di halaman pengirim
//   tidak menimpa perubahan perangkat lain, dan barang yang sudah dihapus
//   orang lain tidak hidup lagi.
// Klien lama yang belum mengirim _merge tetap bisa menyimpan (gabungan per
// id, dokumen masuk menang seperti sebelumnya) sampai halamannya diperbarui.

function mergeList(serverList, incomingList, spec) {
  const server = Array.isArray(serverList) ? serverList : [];
  const incoming = Array.isArray(incomingList) ? incomingList : [];
  const byId = new Map();
  const order = [];
  const noId = [];

  const put = (item) => {
    if (!item || typeof item !== 'object') return;
    if (item.id === undefined || item.id === null || item.id === '') {
      noId.push(item);
      return;
    }
    if (!byId.has(item.id)) order.push(item.id);
    byId.set(item.id, item);
  };

  server.forEach(put);

  let deleted = new Set();
  if (spec && typeof spec === 'object') {
    const changed = new Set(Array.isArray(spec.changed) ? spec.changed : []);
    deleted = new Set(Array.isArray(spec.deleted) ? spec.deleted : []);
    incoming.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      if (item.id === undefined || item.id === null || item.id === '') {
        noId.push(item);
        return;
      }
      // Hanya terapkan yang benar-benar diubah pengirim. Yang tidak diubah
      // mengikuti server (termasuk bila sudah dihapus perangkat lain).
      if (changed.has(item.id)) put(item);
    });
  } else {
    // Klien lama tanpa daftar perubahan: gabungan per id, masuk menang.
    incoming.forEach(put);
  }

  const merged = [];
  for (const id of order) {
    if (!deleted.has(id)) merged.push(byId.get(id));
  }
  // Item/entri tanpa id tidak bisa dideduplikasi per id; pertahankan yang unik.
  const seen = new Set(merged.map((item) => JSON.stringify(item)));
  for (const item of noId) {
    const key = JSON.stringify(item);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

export function mergeDocs(serverDoc, incomingDoc, mergeSpec) {
  const server = serverDoc || {};
  const incoming = incomingDoc || {};
  const spec = mergeSpec && typeof mergeSpec === 'object' ? mergeSpec : null;
  return {
    items: mergeList(server.items, incoming.items, spec ? spec.items : undefined),
    masuk: mergeList(server.masuk, incoming.masuk, spec ? spec.masuk : undefined),
    keluar: mergeList(server.keluar, incoming.keluar, spec ? spec.keluar : undefined),
    // Daftar grup (Kelola Grup): klien lama yang tidak mengirim grupList
    // tidak boleh menghapus grup yang sudah tersimpan.
    grupList: Array.isArray(incoming.grupList)
      ? mergeList(server.grupList, incoming.grupList, spec ? spec.grupList : undefined)
      : (Array.isArray(server.grupList) ? server.grupList : []),
  };
}
