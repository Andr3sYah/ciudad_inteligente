import type { NextConfig } from "next";
import { publicSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [...publicSecurityHeaders],
      },
    ];
  },
};

export default nextConfig;
