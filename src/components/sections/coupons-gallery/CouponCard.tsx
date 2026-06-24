'use client';

import { useState } from 'react';

import { Button } from '../../ui/Button';
import { RichText } from '../../ui/RichText';

export interface CouponCardImages {
	mobile: string;
	desktop: string;
}

export type CouponCardSelectLink = 'Opção de Link' | 'Opção de Copiar';

export interface CouponCardProps {
	images: CouponCardImages;
	title: string;
	description: string;
	selectLink?: CouponCardSelectLink;
	link?: string;
	coupon: string;
	restrictions: string[];
}

export const CouponCardImagesSchema: SchemaObject<CouponCardImages> = {
	type: 'object',
	title: 'Imagens',
	properties: {
		mobile: {
			type: 'string',
			title: 'Imagem mobile',
			widget: { 'ui:widget': 'media-gallery' },
		},
		desktop: {
			type: 'string',
			title: 'Imagem desktop',
			widget: { 'ui:widget': 'media-gallery' },
		},
	},
	required: ['mobile', 'desktop'],
};

export const CouponCardSchema: SchemaObject<CouponCardProps> = {
	type: 'object',
	title: 'Cupom',
	properties: {
		images: CouponCardImagesSchema,
		title: {
			type: 'string',
			title: 'Título',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		description: {
			type: 'string',
			title: 'Descrição',
		},
		selectLink: {
			type: 'string',
			title: 'Ação do botão',
			enum: ['Opção de Link', 'Opção de Copiar'],
			default: 'Opção de Copiar',
		},
		link: {
			type: 'string',
			title: 'Link do botão',
		},
		coupon: {
			type: 'string',
			title: 'Código do cupom',
		},
		restrictions: {
			type: 'array',
			title: 'Restrições',
			items: {
				type: 'string',
				title: 'Restrição',
			},
		},
	},
	required: ['images', 'title', 'description', 'coupon', 'restrictions'],
};

export const CouponCard = ({
	images,
	coupon,
	description,
	restrictions,
	title,
	selectLink = 'Opção de Copiar',
	link,
}: CouponCardProps) => {
	const [copied, setCopied] = useState(false);

	const copy = () => {
		setCopied(true);
		void navigator.clipboard.writeText(coupon);
		setTimeout(() => {
			setCopied(false);
		}, 10000);
	};

	return (
		<div className="bg-neutral-5 flex w-[300px] flex-col items-center overflow-hidden">
			<picture className="block w-full">
				<source srcSet={images.mobile} media="(max-width: 600px)" width={300} height={150} />
				<source srcSet={images.desktop} media="(min-width: 601px)" width={300} height={150} />
				<img
					className="h-full w-full min-w-[265px] object-cover sm:max-w-[300px]"
					src={images.mobile}
					alt="cupom cover"
					decoding="async"
					height={150}
					width={300}
					loading="lazy"
				/>
			</picture>
			<div className="flex flex-col items-center px-6 pt-[25px]">
				<span className="font-lato text-neutral-0 h-[38px] text-center text-sm leading-none whitespace-nowrap [&_strong]:text-base [&_strong]:font-extrabold">
					<RichText content={title} />
				</span>
				<span className="font-lato text-neutral-1 mt-1 text-xs">{description}</span>

				{selectLink === 'Opção de Link' ? (
					<a
						href={link}
						target="_blank"
						rel="noopener noreferrer"
						className="font-lato bg-primary-700 mt-5 flex h-[40px] w-full items-center justify-center rounded-full text-center text-xs font-bold text-white uppercase"
					>
						Acessar
					</a>
				) : (
					<div
						className={`relative mt-6 box-content flex h-[40px] w-[232px] items-center justify-between rounded-full border ${
							copied ? 'border-success-700' : 'border-primary-700'
						}`}
					>
						<span className="font-lato text-neutral-0 flex h-full w-full flex-grow items-center rounded-full bg-white py-[12px] pl-[15px] text-xs font-bold">
							{coupon}
						</span>
						<Button
							data-copied={copied}
							onClick={copy}
							className="font-lato bg-primary-700 data-[copied='true']:bg-success-700 absolute top-0 -right-1 flex h-[40px] w-[76px] items-center justify-center rounded-full text-center text-xs font-bold text-white uppercase"
						>
							{copied ? <span>Copiado</span> : <span>copiar</span>}
						</Button>
					</div>
				)}
				<ul className="font-lato text-neutral-1 mt-6 mb-[25px] flex flex-col items-center text-center text-xs">
					{restrictions.map((restriction, index) => (
						<li key={`${restriction}-${index}`}>* {restriction}</li>
					))}
				</ul>
			</div>
		</div>
	);
};
