/**
 * Confere o CSV público que discovery.config.js baixa em `redirects()`.
 * Não grava o config: a lista não fica mais inline.
 *
 *   REDIRECTS_CSV_URL=https://exemplo/redirects.csv node scripts/redirects/load-csv-redirects.js
 */
const fs = require('node:fs');
const path = require('node:path');

const configPath = path.resolve(__dirname, '../../discovery.config.js');
const config = fs.readFileSync(configPath, 'utf8');
const fromFile = /const PATH_REDIRECTS_CSV_URL = '([^']*)'/.exec(config)?.[1] ?? '';
const url = (process.env.REDIRECTS_CSV_URL || fromFile).trim();

const configModule = require(configPath);
configModule.redirects().then((list) => {
	const paths = list.filter((redirect) => redirect.source !== '/:path*');
	console.log(`${paths.length} redirect(s) de caminho (${url || 'public/redirects.csv'})`);
});
