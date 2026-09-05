import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/SparcleStore",
  assetPrefix: "/SparcleStore/",

  allowedDevOrigins: ["192.168.1.35"],

  images: {
    unoptimized: true,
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
};

export default nextConfig;