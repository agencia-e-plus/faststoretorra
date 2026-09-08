import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { GraphqlVtexSchema } from '@faststore/api';
import { mergeTypeDefs } from '@graphql-tools/merge';
import { printSchemaWithDirectives } from '@graphql-tools/utils';
import { buildASTSchema, parse } from 'graphql';

const root = path.resolve(process.argv[2] ?? process.cwd());

if (process.argv.length > 3) throw new Error('Usage: node scripts/generate-graphql-schema.mjs [root]');

const collectGraphqlFiles = (directory) => {
	if (!existsSync(directory)) return [];
	return readdirSync(directory, { withFileTypes: true })
		.sort((left, right) => left.name.localeCompare(right.name))
		.flatMap((entry) => {
			const entryPath = path.join(directory, entry.name);
			if (entry.isDirectory()) return collectGraphqlFiles(entryPath);
			return entry.isFile() && path.extname(entry.name) === '.graphql' ? [entryPath] : [];
		});
};

const graphqlRoot = path.join(root, 'src', 'graphql');
const customTypeDefs = [
	...collectGraphqlFiles(path.join(graphqlRoot, 'vtex')),
	...collectGraphqlFiles(path.join(graphqlRoot, 'thirdParty')),
].map((filePath) => parse(readFileSync(filePath, 'utf8')));
const schema = buildASTSchema(mergeTypeDefs([printSchemaWithDirectives(GraphqlVtexSchema()), ...customTypeDefs]));
const outputPath = path.join(root, 'api', 'schema.graphql');

mkdirSync(path.dirname(outputPath), { recursive: true });
writeFileSync(
	outputPath,
	`${printSchemaWithDirectives(schema)
		.replace(/[ \t]+$/gm, '')
		.trimEnd()}\n`,
);
console.log(`Generated ${path.relative(process.cwd(), outputPath)}`);
