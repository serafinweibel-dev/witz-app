/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Alte geteilte Links (/?joke=<id>) auf die neue Einzelseite weiterleiten
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'query', key: 'joke', value: '(?<jokeid>[0-9a-fA-F-]{36})' }],
        destination: '/witz/:jokeid',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

module.exports = nextConfig;
