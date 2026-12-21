import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // Canonical host is www: 301 the apex domain so Google indexes one host.
        source: "/:path*",
        has: [{ type: "host", value: "gjejpro.com" }],
        destination: "https://www.gjejpro.com/:path*",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
