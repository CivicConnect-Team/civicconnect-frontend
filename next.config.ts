import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Only use rewrites if NEXT_PUBLIC_API_BASE_URL is not set or is "/api"
    // If it's a full URL, frontend will make direct requests (better for CORS)
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    const backendUrl = apiBaseUrl && apiBaseUrl !== "/api"
      ? apiBaseUrl
      : "http://localhost:8083";

    // Only add rewrite if using "/api" prefix
    if (!apiBaseUrl || apiBaseUrl === "/api") {
      return [
        {
          source: "/api/:path*",
          destination: `${backendUrl}/:path*`,
        },
      ];
    }

    return [];
  },
};

export default nextConfig;
