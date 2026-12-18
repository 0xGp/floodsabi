export default function manifest() {
  return {
    name: 'FloodSabi', short_name: 'FloodSabi', id: '/', start_url: '/', scope: '/', lang: 'en',
    description: 'Check flood risk anywhere in Nigeria, report floods and get heat and safety advice, in five languages.',
    display: 'standalone', orientation: 'portrait', background_color: '#eef3f1', theme_color: '#0d3b40',
    categories: ['weather', 'utilities'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
