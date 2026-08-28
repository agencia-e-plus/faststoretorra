/**
 * Builds the schema.org-style `additionalProperty` entries expected by seal/timer
 * matchers (`name === 'cluster' | 'category'` + `propertyID`).
 *
 * FastStore's native resolver only maps SKU variations/attachments/attributes —
 * not productClusters or category trees from Intelligent Search.
 */

type Variation = { name: string; values: string[] };
type AttachmentValue = { name: string; content: unknown };
type Attribute = { id: string; name: string; value: string; visible?: boolean };

type ProductClusters = Record<string, string> | Array<{ id: string | number; name: string }> | null | undefined;

export type AdditionalPropertyRoot = {
	variations?: Variation[];
	attachmentsValues?: AttachmentValue[];
	attributes?: Attribute[];
	isVariantOf?: {
		productClusters?: ProductClusters;
		categories?: string[];
		categoriesIds?: string[];
	};
};

export type PropertyValue = {
	name: string;
	value: unknown;
	propertyID?: string;
	valueReference?: unknown;
};

const VALUE_REFERENCES = {
	attachment: 'ATTACHMENT',
	specification: 'SPECIFICATION',
	attribute: 'ATTRIBUTE',
	productCluster: 'PRODUCT_CLUSTER',
	category: 'CATEGORY',
} as const;

/** Native FastStore mapping (variations + attachments + attributes). */
export const buildNativeAdditionalProperty = (root: AdditionalPropertyRoot): PropertyValue[] => {
	const { variations: specifications = [], attachmentsValues = [], attributes = [] } = root;

	const propertyValueSpecifications = specifications.flatMap(({ name, values }) =>
		values.map((value) => ({
			name,
			value,
			valueReference: VALUE_REFERENCES.specification,
		})),
	);

	const propertyValueAttachments = attachmentsValues.map((attachment) => ({
		name: attachment.name,
		value: attachment.content,
		valueReference: VALUE_REFERENCES.attachment,
	}));

	const propertyValueAttributes = attributes.map((attribute) => ({
		propertyID: attribute.id,
		name: attribute.name,
		value: attribute.value,
		valueReference: {
			valueReference: VALUE_REFERENCES.attribute,
			visible: attribute.visible,
		},
	}));

	return [...propertyValueSpecifications, ...propertyValueAttachments, ...propertyValueAttributes];
};

export const buildClusterProperties = (productClusters: ProductClusters): PropertyValue[] => {
	if (!productClusters) return [];

	if (Array.isArray(productClusters)) {
		return productClusters
			.filter((cluster) => cluster?.id != null)
			.map(({ id, name }) => ({
				name: 'cluster',
				value: name ?? '',
				propertyID: String(id),
				valueReference: VALUE_REFERENCES.productCluster,
			}));
	}

	return Object.entries(productClusters).map(([id, name]) => ({
		name: 'cluster',
		value: name,
		propertyID: String(id),
		valueReference: VALUE_REFERENCES.productCluster,
	}));
};

/**
 * Same derivation as product-analysis: join category name paths with id paths,
 * dedupe by id across trees.
 */
export const buildCategoryProperties = (categories: string[] = [], categoriesIds: string[] = []): PropertyValue[] => {
	const seen = new Set<string>();
	const properties: PropertyValue[] = [];

	categories.forEach((categoryPath, pathIndex) => {
		const names = categoryPath.split('/').filter(Boolean);
		const ids = categoriesIds[pathIndex]?.split('/').filter(Boolean) ?? [];

		names.forEach((value, index) => {
			const propertyID = ids[index] ?? '';
			if (!propertyID || seen.has(propertyID)) return;

			seen.add(propertyID);
			properties.push({
				name: 'category',
				value,
				propertyID,
				valueReference: VALUE_REFERENCES.category,
			});
		});
	});

	return properties;
};

export const resolveAdditionalProperty = (root: AdditionalPropertyRoot): PropertyValue[] => {
	const { isVariantOf } = root;

	return [
		...buildNativeAdditionalProperty(root),
		...buildClusterProperties(isVariantOf?.productClusters),
		...buildCategoryProperties(isVariantOf?.categories, isVariantOf?.categoriesIds),
	];
};
