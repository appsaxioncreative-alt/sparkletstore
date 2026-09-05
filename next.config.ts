import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",

  allowedDevOrigins: ["192.168.1.35"],

  images: {
    unoptimized: true, // required for static export — remotePatterns won't work at runtime otherwise
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "bblunt.com",
      },
      {
        protocol: "https",
        hostname: "greencairoindia.com",
      },
    ],
  },

  // Uncomment ONLY if deploying to username.github.io/SparcleStore
  // basePath: "/SparcleStore",
  // assetPrefix: "/SparcleStore/",
};

export default nextConfig;