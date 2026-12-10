
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/SparcleStore",
  allowedDevOrigins: ["192.168.1.37"],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "greencairoindia.com",
        pathname: "/**",
      },
    ],
  },

  async redirects() {
    return [
      {
        source: "/",
        destination: "/SparcleStore",
        permanent: false,
        basePath: false,
      },
    ];
  },
};

export default nextConfig;
