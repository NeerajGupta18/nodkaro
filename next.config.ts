import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        // Keeps private approval links out of the Referer header.
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    }];
  },
};
export default config;
