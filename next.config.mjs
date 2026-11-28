/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the build strict so real errors are caught, not hidden.
  reactStrictMode: true,
  webpack: (config, { webpack, isServer }) => {
    // pptxgenjs dynamically imports `node:fs` / `node:https` inside its
    // Node-only code paths (writing a file to disk). Webpack cannot
    // resolve the `node:` scheme in the browser bundle, so replace those
    // requests with an empty module. The browser code path (Blob output,
    // which is all we use) never touches them. Server build is untouched.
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
