import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  turbopack: {
    resolveAlias: {
      '@aptos-connect/wallet-adapter-plugin': path.resolve(__dirname, 'shims/aptos-connect-shim.js'),
      '@aptos-connect/wallet-adapter-plugin/*': path.resolve(__dirname, 'shims/aptos-connect-shim.js'),
    },
  },
  webpack: (config) => {
    config.resolve.alias['@aptos-connect/wallet-adapter-plugin'] = path.resolve(__dirname, 'shims/aptos-connect-shim.js')
    return config
  },
};

export default nextConfig;
