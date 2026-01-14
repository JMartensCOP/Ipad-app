/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@ipad-app/ui', '@ipad-app/config'],
  output: 'standalone',
};

module.exports = nextConfig;

