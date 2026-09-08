const path = require('node:path');
const fs = require('node:fs');

const root = __dirname;
const envPath = path.join(root, 'vtex.env');
if (typeof process.loadEnvFile === 'function' && fs.existsSync(envPath)) process.loadEnvFile(envPath);
if (!process.env.FS_DISCOVERY_APP_KEY && process.env.VTEX_APP_KEY)
	process.env.FS_DISCOVERY_APP_KEY = process.env.VTEX_APP_KEY;
if (!process.env.FS_DISCOVERY_APP_TOKEN && process.env.VTEX_APP_TOKEN)
	process.env.FS_DISCOVERY_APP_TOKEN = process.env.VTEX_APP_TOKEN;

const storeConfig = require('./discovery.config');

const aliases = {
	'@generated': path.join(root, 'api'),
	src: path.join(root, 'src'),
	'discovery.config$': path.join(root, 'discovery.config.js'),
};

module.exports = {
	poweredByHeader: false,
	outputFileTracingRoot: root,
	experimental: {
		inlineCss: true,
	},
	images: {
		deviceSizes: [360, 412, 540, 768, 1280, 1440],
		imageSizes: [34, 68, 154, 320],
		loader: 'custom',
		loaderFile: './src/faststore/image-loader.ts',
		remotePatterns: [
			{
				protocol: 'https',
				hostname: `${storeConfig.api.storeId}.vtexassets.com`,
				pathname: '/**',
			},
			{ protocol: 'https', hostname: 'torrafaststore.vtexassets.com', pathname: '/**' },
			{ protocol: 'https', hostname: 'assets.decocms.com' },
			{ protocol: 'https', hostname: 'decoims.com', pathname: '/**' },
			{ protocol: 'https', hostname: '**.decoims.com', pathname: '/**' },
		],
	},
	redirects: storeConfig.redirects,
	rewrites: storeConfig.rewrites,
	webpack: (config) => {
		config.resolve.alias = { ...config.resolve.alias, ...aliases };
		return config;
	},
	turbopack: {
		root,
		resolveAlias: {
			'@generated': './api',
			src: './src',
			'discovery.config': './discovery.config.js',
		},
	},
};
