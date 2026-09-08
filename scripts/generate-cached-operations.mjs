import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Kind, OperationTypeNode, parse } from 'graphql';

const root = path.resolve(process.argv[2] ?? process.cwd());
if (process.argv.length > 3) throw new Error('Usage: node scripts/generate-cached-operations.mjs [root]');

const apiRoot = path.join(root, 'api');
const persistedDocuments = JSON.parse(readFileSync(path.join(apiRoot, 'persisted-documents.json'), 'utf8'));
if (typeof persistedDocuments !== 'object' || persistedDocuments === null || Array.isArray(persistedDocuments)) {
	throw new TypeError('Persisted documents must be an object');
}

const operationNames = [];
for (const operation of Object.values(persistedDocuments)) {
	if (typeof operation !== 'string') throw new TypeError('Each persisted document must be a GraphQL string');
	const document = parse(operation);
	if (
		document.definitions.some(
			(definition) =>
				definition.kind === Kind.OPERATION_DEFINITION && definition.operation === OperationTypeNode.MUTATION,
		)
	)
		continue;
	for (const definition of document.definitions) {
		if (
			definition.kind === Kind.OPERATION_DEFINITION &&
			definition.operation === OperationTypeNode.QUERY &&
			definition.name?.value
		) {
			operationNames.push(definition.name.value);
		}
	}
}

mkdirSync(apiRoot, { recursive: true });
writeFileSync(path.join(apiRoot, 'cached-operations.json'), `${JSON.stringify(operationNames, null, 2)}\n`);
console.log(`Generated ${path.relative(process.cwd(), path.join(apiRoot, 'cached-operations.json'))}`);
