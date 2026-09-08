import type { CodegenConfig } from '@graphql-codegen/cli';
import { Kind, type DocumentNode } from 'graphql';

const getOperationName = (document: DocumentNode) => {
	for (const definition of document.definitions) {
		if (definition.kind === Kind.OPERATION_DEFINITION && definition.name?.value) {
			return definition.name.value;
		}
	}
	return 'UnknownOperation';
};

const config: CodegenConfig = {
	overwrite: true,
	errorsOnly: false,
	schema: './api/schema.graphql',
	documents: ['./src/**/*.{ts,tsx}'],
	generates: {
		'./api/': {
			preset: 'client',
			config: {
				preResolveTypes: true,
				avoidOptionals: true,
				enumsAsTypes: true,
				skipTypeNameForRoot: true,
				skipTypename: true,
				allowEnumStringTypes: false,
				flattenGeneratedTypes: true,
				namingConvention: 'change-case-all#pascalCase',
				exportFragmentSpreadSubTypes: true,
				documentMode: 'string',
			},
			presetConfig: {
				fragmentMasking: false,
				gqlTagName: 'gql',
				onExecutableDocumentNode: (document: DocumentNode) => ({
					operationName: getOperationName(document),
				}),
				persistedDocuments: {
					mode: 'replaceDocumentWithHash',
					hashPropertyName: 'operationHash',
				},
			},
		},
	},
};

export default config;
