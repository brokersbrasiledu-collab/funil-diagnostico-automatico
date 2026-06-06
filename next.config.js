/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Permite exibir imagens de qualquer CDN (Instagram usa hosts dinâmicos).
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
};

module.exports = nextConfig;
