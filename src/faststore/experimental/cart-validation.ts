import deepEquals from 'fast-deep-equal';

export type CartValidationSnapshot = {
	id: string;
	items: unknown[];
	messages?: unknown[];
	shouldSplitItem?: boolean;
};

export function isSameCartSnapshot(current: CartValidationSnapshot, validated: CartValidationSnapshot) {
	return deepEquals(current, validated);
}
