// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,

  // Pin production builds to the migrated API, including hosted build variables.
  ...(process.env.NODE_ENV === "production"
    ? {
        env: {
          NEXT_PUBLIC_API_URL: "https://gyonex-api-4cd48039d86f.herokuapp.com/api/v1",
          NEXT_PUBLIC_API_BASE: "https://gyonex-api-4cd48039d86f.herokuapp.com",
        },
      }
    : {}),

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "coin-images.coingecko.com",
        pathname: "/coins/images/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },

  sassOptions: {
    additionalData: `$var: red;`,
  },

  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination:
          "https://gyonex-api-4cd48039d86f.herokuapp.com/api/v1/:path*",
      },
    ];
  },

  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: [
        {
          loader: "@svgr/webpack",
          options: {
            icon: true,
            svgo: true,
            svgoConfig: {
              plugins: [
                { name: "removeAttrs", params: { attrs: "(fill|stroke)" } },
              ],
            },
          },
        },
      ],
    });
    return config;
  },
};

export default nextConfig;
