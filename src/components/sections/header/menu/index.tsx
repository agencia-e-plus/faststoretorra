export interface LabelProps {
	text: string;
	url?: string;
	highlightType?: 'regular' | 'new' | 'outlet';
}

export interface ItemProps {
	label?: LabelProps;
	children?: ItemProps[];
}

export interface MenuProps {
	gaEvent?: GAEvent;
	items?: ItemProps[];
}
