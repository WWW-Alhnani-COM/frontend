const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_API_TIMEOUT: process.env.NEXT_PUBLIC_API_TIMEOUT,
    NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV,
  },
};
// frontend/next.config.js
const path = require('path');

module.exports = {
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;