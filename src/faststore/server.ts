import {
	BadRequestError,
	GraphqlVtexContextFactory,
	GraphqlVtexSchema,
	type APIOptions,
	type CacheControl,
} from '@faststore/api';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { execute as executeGraphQL, getOperationAST, parse, validate, type GraphQLSchema } from 'graphql';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import persistedDocuments from '../../api/persisted-documents.json';
import packageJson from '../../package.json';
import storeConfig from '../../discovery.config';
import thirdPartyResolvers from '../graphql/thirdParty/resolvers';
import customResolvers from '../graphql/vtex/resolvers';

export interface Operation {
	__meta__?: {
		operationName?: string;
		operationHash?: string;
	};
}

export interface ExecuteOptions<V = Record<string, unknown>> {
	operation: Operation;
	variables: V;
	query?: string | null;
}

export interface ExecuteContext {
	headers: Record<string, string>;
}

type PersistedDocuments = Record<string, string>;

const documents = persistedDocuments as PersistedDocuments;
const apiConfig = storeConfig.api as unknown as Record<string, unknown>;
const analyticsConfig = storeConfig.analytics as unknown as Record<string, unknown>;

const apiOptions: APIOptions = {
	platform: storeConfig.platform as APIOptions['platform'],
	account: storeConfig.api.storeId,
	environment: storeConfig.api.environment as APIOptions['environment'],
	subDomainPrefix: storeConfig.api.subDomainPrefix ?? ['www'],
	hideUnavailableItems: storeConfig.api.hideUnavailableItems,
	showSponsored: Boolean(apiConfig.showSponsored),
	simulationBehavior: (storeConfig.api as Record<string, unknown>)
		.simulationBehavior as APIOptions['simulationBehavior'],
	incrementAddress: storeConfig.api.incrementAddress,
	channel: storeConfig.session.channel,
	locale: storeConfig.session.locale,
	flags: {
		enableOrderFormSync: true,
		enableUnavailableItemsOnCart: Boolean(apiConfig.enableUnavailableItemsOnCart),
	},
	version: packageJson.version,
	OTEL: { enabled: Boolean(analyticsConfig.otelEnabled) },
	discoveryConfig: storeConfig,
};

export function getFinalAPISchema(): GraphQLSchema {
	const generatedTypeDefs = parse(readFileSync(path.join(process.cwd(), 'api/schema.graphql'), 'utf8'));
	const customSchema = makeExecutableSchema({
		typeDefs: generatedTypeDefs,
		resolvers: [customResolvers, thirdPartyResolvers],
	});
	return GraphqlVtexSchema(customSchema);
}

const contextFactoryPromise = GraphqlVtexContextFactory(apiOptions);
const schema = getFinalAPISchema();

export async function execute<V extends Record<string, unknown>, D>(
	options: ExecuteOptions<V>,
	envelopContext: ExecuteContext = { headers: {} },
): Promise<{
	data: D;
	errors: unknown[];
	extensions: {
		cacheControl?: CacheControl;
		cookies: Map<string, Record<string, string>> | null;
	};
}> {
	const operationName = options.operation.__meta__?.operationName;
	const operationHash = options.operation.__meta__?.operationHash;
	if (!operationName || !operationHash) throw new BadRequestError('GraphQL operation metadata is required.');

	const query = options.query ?? documents[operationHash];
	if (!query) {
		throw new BadRequestError(
			`No query found for operationName ${operationName} and operationHash ${operationHash}.`,
		);
	}

	const document = parse(query);
	if (!getOperationAST(document, operationName)) {
		throw new BadRequestError(`Operation ${operationName} does not match persisted document ${operationHash}.`);
	}

	const validationErrors = validate(schema, document);
	if (validationErrors.length > 0) {
		return {
			data: undefined as D,
			errors: [...validationErrors],
			extensions: { cookies: null },
		};
	}

	const contextFactory = await contextFactoryPromise;
	const contextValue = contextFactory(envelopContext);
	const result = await executeGraphQL({
		schema,
		document,
		variableValues: options.variables,
		contextValue,
		operationName,
	});

	return {
		data: result.data as D,
		errors: [...(result.errors ?? [])],
		extensions: {
			cookies: contextValue.storage.cookies,
			cacheControl: (contextValue as typeof contextValue & { cacheControl?: CacheControl }).cacheControl,
		},
	};
}
