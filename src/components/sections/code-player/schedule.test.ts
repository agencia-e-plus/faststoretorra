import { describe, expect, test } from 'bun:test';

import { normalizeCodePlayerDelay, shouldRenderCodePlayerScript } from './schedule';

describe('CodePlayer scheduling', () => {
	test('does not render before engagement even when the custom delay elapsed', () => {
		expect(shouldRenderCodePlayerScript(false, true)).toBe(false);
	});

	test('keeps a script pending until its custom delay elapsed after engagement', () => {
		expect(shouldRenderCodePlayerScript(true, false)).toBe(false);
		expect(shouldRenderCodePlayerScript(true, true)).toBe(true);
	});

	test('normalizes missing and negative custom delays', () => {
		expect(normalizeCodePlayerDelay(undefined)).toBe(0);
		expect(normalizeCodePlayerDelay(-100)).toBe(0);
		expect(normalizeCodePlayerDelay(250)).toBe(250);
	});
});
