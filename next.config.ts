import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        // IMPORTANT: Replace this hostname with your actual
        // Supabase project URL from your .env file.
        // For example: 'abcdefgzyxw.supabase.co'
        hostname: "nahmfueittiwgutgbrhr.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
