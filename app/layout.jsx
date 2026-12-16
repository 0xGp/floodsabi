import './globals.css';

export const metadata = {
  title: 'FloodSabi: flood risk for your community',
  description: 'Check flood risk anywhere in Nigeria, report floods, and warn people with basic phones.',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-192.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0d3b40' };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
