import { createMDX } from 'fumadocs-mdx/next';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const withMDX = createMDX({
  macro: {
    include: ['**/*.ts', '**/*.tsx'],
  },
});
const websiteDir = path.dirname(fileURLToPath(import.meta.url));
const isGitHubPages = process.env.GITHUB_PAGES === 'true';

export default withMDX({
  ...(isGitHubPages
    ? {
        output: 'export',
        basePath: '/cohors',
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {}),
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
