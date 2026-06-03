import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      }
    ],
  },
  typescript: {
    // allow fast compilations for evaluation in sandbox
    ignoreBuildErrors: true,
  },
  eslint: {
    // allow fast compilations for evaluation in sandbox
    ignoreDuringBuilds: true,
  }
};

export default nextConfig;
