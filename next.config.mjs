/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: ['leaflet'],
  webpack: (config, { isServer }) => {
    // Prevent client bundle from trying to polyfill Node core modules used by 'pg'
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        'pg-native': false,
      };
    }
    // Avoid bundling optional native dependency
    config.externals = [...(config.externals || []), 'pg-native'];
    return config;
  },
};

export default nextConfig;
