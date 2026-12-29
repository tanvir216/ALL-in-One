import { fileURLToPath } from 'node:url'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the build strict so real errors are caught, not hidden.
  reactStrictMode: true,
  webpack: (config, { webpack, isServer }) => {

    if (!isServer) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource) => {
          resource.request = fileURLToPath(new URL('./src/lib/empty-module.js', import.meta.url))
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
  async redirects() {
    return [
      { source: '/tools/pdf-to-word', destination: '/tools', permanent: false },
      { source: '/tools/word-to-pdf', destination: '/tools', permanent: false },
      { source: '/tools/pdf-to-excel', destination: '/tools', permanent: false },
      { source: '/tools/excel-to-pdf', destination: '/tools', permanent: false },
      { source: '/tools/pdf-to-pptx', destination: '/tools', permanent: false },
      { source: '/tools/ppt-to-pdf', destination: '/tools', permanent: false },
      { source: '/tools/word-to-pptx', destination: '/tools', permanent: false },
      { source: '/tools/jpeg-to-word', destination: '/tools', permanent: false },
      { source: '/tools/pdf-to-markdown', destination: '/tools', permanent: false },
      { source: '/tools/html-to-pdf', destination: '/tools', permanent: false },
    ]
  }
}

export default nextConfig
