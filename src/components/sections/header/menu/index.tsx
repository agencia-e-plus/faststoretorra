export interface LabelProps {
	text: string;
	url?: string;
	highlightType?: 'regular' | 'new' | 'outlet';
}

export interface ItemProps {
	/**
	 * Usado apenas pelo editor do CMS para nomear este item na lista lateral
	 * (ex.: "Feminino"). Não é exibido no site.
	 */
	__editorItemTitle?: string;
	label?: LabelProps;
	children?: ItemProps[];
}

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
		title: `Nível ${currentLevel} / Item`,
		properties: {
			__editorItemTitle: {
				type: 'string',
				title: 'Nome do item (nesta lista)',
				description:
					'Use o mesmo texto do campo "Nome/Título" abaixo. Só serve para identificar o item aqui no editor.',
			},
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
