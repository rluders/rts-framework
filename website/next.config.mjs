import { createMDX } from 'fumadocs-mdx/next';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const withMDX = createMDX({
  macro: {
    include: ['**/*.ts', '**/*.tsx'],
  },
});
const websiteDir = path.dirname(fileURLToPath(import.meta.url));

export default withMDX({
  turbopack: {
    root: path.resolve(websiteDir, '..'),
  },
  webpack(config) {
    config.resolve ??= {};
    config.resolve.modules ??= [];
    config.resolve.modules.unshift(path.join(websiteDir, 'node_modules'));
    return config;
  },
});
