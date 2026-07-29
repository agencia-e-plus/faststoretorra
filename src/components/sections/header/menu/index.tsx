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

/** @title Configuração do menu (navbar) */
export interface MenuProps {
	gaEvent?: GAEvent;
	items?: ItemProps[];
}

// Schema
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
		// Template Mustache (suportado pelo admin da deco): mostra o valor de `label.text`
		// — o nome do item — na lista, em vez de um rótulo estático igual para todos.
		// Item recém-criado (sem nome) aparece com título vazio até ser preenchido.
		title: `{{{label.text}}}`,
		properties: {
			label: LabelSchema,
			children:
				currentLevel === depth ? undefined : { type: 'array', items: buildSchema(depth, currentLevel + 1) },
		},
	};
};

export const MenuSchema: SchemaObject<MenuProps> = {
	type: 'object',
	title: 'Configuração do menu (navbar)',
	properties: {
		items: {
			type: 'array',
			items: buildSchema(2),
		},
	},
};
