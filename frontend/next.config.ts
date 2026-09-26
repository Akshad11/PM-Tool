import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backendUrl =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.INTERNAL_API_URL ||
      (process.env.NODE_ENV === 'production' ? 'http://backend:5000' : 'http://127.0.0.1:5000');

    return [
      {
        source: '/api/v1/:path*',
        destination: `${backendUrl}/api/v1/:path*`,
      },
      {
        source: '/docs/:path*',
        destination: `${backendUrl}/docs/:path*`,
      },
      {
        source: '/docs',
        destination: `${backendUrl}/docs`,
      },
    ];
  },
};

export default nextConfig;
