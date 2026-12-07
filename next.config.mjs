/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the build strict so real errors are caught, not hidden.
  reactStrictMode: true,
  webpack: (config, { webpack, isServer }) => {

    if (!isServer) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource) => {
          resource.request = new URL('./src/lib/empty-module.js', import.meta.url).pathname
        })
      )
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        https: false,
        http: false,
        crypto: false,
        stream: false,
        os: false,
        zlib: false,
        buffer: false,
      }
    }
    return config
  },
}

export default nextConfig
