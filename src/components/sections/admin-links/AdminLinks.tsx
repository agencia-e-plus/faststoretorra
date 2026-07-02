import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface AdminLinkItem {
	image: string;
	category: string;
	action: string;
	href?: string;
	newTab?: boolean;
}

export interface AdminLinksProps {
	sectionProps: SectionProps;
	links: AdminLinkItem[];
}

const AdminLinkItemSchema: SchemaObject<AdminLinkItem> = {
	type: 'object',
	title: 'Link administrativo',
	properties: {
		image: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		category: {
			type: 'string',
			title: 'Categoria',
		},
		action: {
			type: 'string',
			title: 'Ação',
		},
		href: {
			type: 'string',
			title: 'URL',
		},
		newTab: {
			type: 'boolean',
			title: 'Abrir em nova aba',
		},
	},
	required: ['image', 'category', 'action'],
};

const cardClassName =
	'group flex w-full min-w-[240px] max-w-[320px] flex-col items-center justify-center gap-9 rounded-[30px] bg-neutral-2 px-5 py-5 text-center text-white transition-all duration-[400ms] ease-in-out hover:border-primary-700 hover:bg-primary-700/90 hover:text-white';

const contentClassName = 'flex w-full flex-col items-center gap-9 pt-5 text-center no-underline';

function AdminLinkCard({ image, category, action, href, newTab }: AdminLinkItem) {
	const content = (
		<>
			<img src={image} width={35} height={35} alt="" loading="lazy" decoding="async" className="inline-block" />
			<h3 className="font-lato text-[22px] leading-7 font-semibold">
				<span className="block font-light">{category}</span>
				{action}
			</h3>
		</>
	);

	if (href) {
		return (
			<a
				href={href}
				target={newTab ? '_blank' : undefined}
				rel={newTab ? 'noopener noreferrer' : undefined}
				className={`${cardClassName} ${contentClassName}`}
			>
				{content}
			</a>
		);
	}

	return <div className={cardClassName}>{content}</div>;
}

export const AdminLinks = ({ sectionProps, links }: AdminLinksProps) => {
	return (
		<Section {...sectionProps}>
			<div className="container-center mx-auto w-full px-5 pt-8 pb-4 xl:px-0">
				<div className="mx-auto flex max-w-[1080px] flex-wrap justify-center gap-10">
					{links.map((link, index) => (
						<AdminLinkCard key={`${link.action}-${index}`} {...link} />
					))}
				</div>
			</div>
		</Section>
	);
};

export const AdminLinksSchema: SchemaObject<AdminLinksProps> = {
	type: 'object',
	title: 'Admin Links - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
		links: {
			type: 'array',
			title: 'Links',
			items: AdminLinkItemSchema,
		},
	},
	required: ['links'],
};
