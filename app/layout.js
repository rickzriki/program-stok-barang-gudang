export const metadata = {
  title: 'Program Stok Barang Gudang — PT. Meleo Mahkota Abadi',
  description: 'Aplikasi pencatatan stok barang gudang PT. Meleo Mahkota Abadi',
  icons: {
    icon: '/icon-192',
    apple: '/icon-192',
  },
  appleWebApp: {
    capable: true,
    title: 'Stok Gudang',
    statusBarStyle: 'default',
  },
};

export const viewport = {
  themeColor: '#14532d',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <style>{`button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #15803d; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }`}</style>
      </head>
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', background: '#f7faf7', color: '#1f2937' }}>
        {children}
      </body>
    </html>
  );
}
