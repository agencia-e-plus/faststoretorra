export interface LabelProps {
	/**
	 * @title Nome/Título
	 * @description Nome do item / Título do submenu
	 */
	text: string;
	/** @title URL */
	url?: string;
	/**
	 * @title Tipo de destaque
	 * @default regular
	 */
	highlightType?: 'regular' | 'new' | 'outlet';
}

export interface ItemProps {
	label?: LabelProps;
	children?: ItemProps[];
}

// JSON Schema has no clean way to represent an arbitrarily deep recursive
// type, so the CMS-configurable menu is unrolled to a fixed depth instead —
// same limit the old hand-written `buildSchema(2)` schema enforced.
// `ItemProps` above remains the true (unbounded) type used at render time;
// `MenuItemLevel0` is structurally assignable to it since every level below
// the cap simply omits the optional `children` field.
/** @title Nível 2 / Item */
interface MenuItemLevel2 {
	label?: LabelProps;
}

/** @title Nível 1 / Item */
interface MenuItemLevel1 {
	label?: LabelProps;
	children?: MenuItemLevel2[];
}

/** @title Nível 0 / Item */
interface MenuItemLevel0 {
	label?: LabelProps;
	children?: MenuItemLevel1[];
}

/** @title Configuração do menu (navbar) */
export interface MenuProps {
	/** @ignore not CMS-configurable — kept out of the schema, same as before */
	gaEvent?: GAEvent;
	items?: MenuItemLevel0[];
}

// Unused by the CMS generation pipeline — MenuProps' own JSDoc (with the
// depth-capped MenuItemLevel0/1/2 types above) drives the schema now. Kept
// for reference only; not type-checked against the current (narrower/level-
// capped) prop types.
const LabelSchema: SchemaObject<LabelProps> = {
	type: 'object',
	properties: {
		text: {
			type: 'string',
			title: 'Nome/Título',
			description: 'Nome do item / Título do submenu',
		},
		url: {
			type: 'string',
			title: 'URL',
		},
		highlightType: {
			type: 'string',
			title: 'Tipo de destaque',
			enum: ['regular', 'new', 'outlet'],
			enumNames: ['Padrão', 'Novidade', 'Outlet'],
			default: 'regular',
		},
	},
};

const buildSchema = (depth: number, currentLevel: number = 0): SchemaObject<ItemProps> => {
	return {
		type: 'object',
		title: `Nível ${currentLevel} / Item`,
		properties: {
			label: LabelSchema,
			children:
				currentLevel === depth ? undefined : { type: 'array', items: buildSchema(depth, currentLevel + 1) },
		},
	};
};

export const MenuSchema: SchemaObject = {
	type: 'object',
	title: 'Configuração do menu (navbar)',
	properties: {
		items: {
			type: 'array',
			items: buildSchema(2),
		},
	},
};
