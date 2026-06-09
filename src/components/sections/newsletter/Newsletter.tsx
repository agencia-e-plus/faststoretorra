import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Image } from '../../ui/Image';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { NEWSLETTER_MOCK } from './newsletter.mock';

export interface NewsletterContent {
	title: string;
	subtitle: string;
}

export interface AppStoreBadge {
	src: string;
	href: string;
	alt: string;
}

export interface AppBlock {
	qrCode: string;
	ios: AppStoreBadge;
	android: AppStoreBadge;
}

export interface NewsletterProps {
	sectionProps: SectionProps;
	newsletter: NewsletterContent;
	app: AppBlock;
}

type FormErrors = {
	email: string;
	LGPD: string;
};

const NewsletterContentSchema: SchemaObject<NewsletterContent> = {
	type: 'object',
	title: 'Newsletter',
	required: ['title', 'subtitle'],
	properties: {
		title: {
			type: 'string',
			title: 'Título',
		},
		subtitle: {
			type: 'string',
			title: 'Subtítulo',
		},
	},
};

const AppStoreBadgeSchema: SchemaObject<AppStoreBadge> = {
	type: 'object',
	title: 'Badge da loja de apps',
	required: ['src', 'href', 'alt'],
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		href: {
			type: 'string',
			title: 'URL',
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
		},
	},
};

const AppBlockSchema: SchemaObject<AppBlock> = {
	type: 'object',
	title: 'App Torra',
	required: ['qrCode', 'ios', 'android'],
	properties: {
		qrCode: {
			type: 'string',
			title: 'QR Code',
			widget: { 'ui:widget': 'media-gallery' },
		},
		ios: AppStoreBadgeSchema,
		android: AppStoreBadgeSchema,
	},
};

const NEWSLETTER_ENDPOINT = 'https://cloud.news.lojastorra.com.br/integracaossjs';

export const Newsletter = (props: NewsletterProps) => {
	const { sectionProps, newsletter, app } = props;
	const emailInputRef = useRef<HTMLInputElement>(null);
	const lgpdInputRef = useRef<HTMLInputElement>(null);
	const [errors, setErrors] = useState<FormErrors>({ email: '', LGPD: '' });
	const [feedBackMessage, setFeedBackMessage] = useState('');

	useEffect(() => {
		if (lgpdInputRef.current) {
			lgpdInputRef.current.checked = true;
		}
	}, []);

	const feedBackMessageFormatted = useMemo(() => {
		if (!feedBackMessage) return '';
		return feedBackMessage.replace(/<\w*>/g, '').replace(/<\/\w*>/g, '');
	}, [feedBackMessage]);

	const isEmailValid = () => {
		const email = emailInputRef.current?.value;
		return email?.match(/^[^@]+@[^@]+\.[^@]+$/);
	};

	const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const email = emailInputRef.current?.value;

		setErrors({ email: '', LGPD: '' });

		if (!email) {
			setErrors((prev) => ({ ...prev, email: 'Preencha o campo e-mail' }));
			return;
		}

		if (!isEmailValid()) {
			setErrors((prev) => ({ ...prev, email: 'Preencha um e-mail válido' }));
			return;
		}

		if (!lgpdInputRef.current?.checked) {
			setErrors((prev) => ({ ...prev, LGPD: 'Aceite necessário' }));
			return;
		}

		const data = {
			email,
			optin: 'true',
		};

		try {
			const formData = new FormData();

			for (const [key, value] of Object.entries(data)) {
				formData.append(key, value);
			}

			const response = await fetch(NEWSLETTER_ENDPOINT, {
				method: 'POST',
				body: formData,
			});

			const responseJson = await response.json();

			if (responseJson.statusCode === 200) {
				setFeedBackMessage('Seu e-mail foi cadastrado com sucesso.');
			} else {
				setFeedBackMessage(responseJson.message);
			}
		} catch {
			setFeedBackMessage('Erro ao cadastrar.');
		}
	};

	return (
		<Section {...sectionProps}>
			<div
				className="bg-secondary-700 relative mt-13 flex w-full flex-col pt-[100px] lg:pt-[84px]"
				style={{
					clipPath: 'polygon(0 calc((100vw * 100) / 1980),100% 0,100% 100%,0 100%)',
				}}
			>
				<div className="mx-auto -mt-8 flex w-full max-w-[1079px] flex-col items-center justify-between gap-9 px-6 pb-10 lg:mt-3 lg:flex-row-reverse lg:gap-0 lg:px-0">
					<div className="flex w-full flex-col items-center gap-1 lg:max-w-[420px] lg:items-start">
						<div className="flex flex-col items-center gap-1 lg:flex-row lg:gap-2">
							<Icon id="Email" width={29} height={20} />
							<p className="font-lato text-center text-[23px] font-extrabold text-white">
								{newsletter.title ?? 'Cadastre-se em nossa Newsletter'}
							</p>
						</div>
						<p className="font-lato mb-3 text-center text-xs text-white lg:text-sm">
							{newsletter.subtitle ?? 'Cadastre-se e receba promoções, novidades e ofertas exclusivas.'}
						</p>
						{feedBackMessage !== '' ? (
							<div className="flex h-[106px] w-full items-center justify-center">
								<span className="text-lg text-white">{feedBackMessageFormatted}</span>
							</div>
						) : (
							<form onSubmit={onSubmit} className="w-full max-w-[378px] lg:max-w-[440px]">
								<div className="relative flex w-full">
									<div className="relative flex w-full flex-col">
										<label htmlFor="email" className="font-lato mb-2 ml-3 text-sm text-white">
											Digite seu email
										</label>

										<div className="flex h-12 max-h-12">
											<input
												id="email"
												ref={emailInputRef}
												className={`font-lato h-full w-full max-w-[266px] bg-white px-5 text-xs outline-none ${
													errors.LGPD || errors.email ? 'border-primary-700 border' : ''
												}`}
												placeholder="seuemail@seuemail.com.br"
											/>
											<Button
												type="submit"
												className="bg-primary-700 hover:bg-primary-500 font-lato h-12 max-h-12 max-w-[112px] px-6 text-center font-bold text-white transition-colors hover:text-white"
											>
												Cadastrar
											</Button>
										</div>
										<span className="text-danger-700 font-lato mt-2 ml-3 text-sm leading-3">
											{errors.email}
										</span>
									</div>
								</div>
								<div className="relative mt-5 ml-3 flex items-center lg:ml-0">
									<input
										id="LGPD"
										type="checkbox"
										ref={lgpdInputRef}
										name="LGPD"
										className="peer checked:bg-success-700 relative h-4 w-4 shrink-0 appearance-none bg-white text-white"
									/>
									<svg
										className="pointer-events-none absolute ml-[2px] hidden h-3 w-3 peer-checked:block"
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										fill="none"
										stroke="white"
										strokeWidth={4}
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden
									>
										<polyline points="20 6 9 17 4 12" />
									</svg>
									<label
										htmlFor="LGPD"
										className="font-lato inline-block max-w-[260px] pl-1 text-xs text-white lg:max-w-full"
									>
										Permito o recebimento por e-mail de promoções e novidades das Lojas Torra
									</label>
								</div>
								{errors.LGPD && (
									<span className="font-lato inline-block pl-4 text-[11px] leading-3 text-red-500">
										{errors.LGPD}
									</span>
								)}
							</form>
						)}
					</div>

					<div className="flex w-full flex-col items-center gap-4 lg:max-w-[500px] lg:flex-row">
						<Image
							src={app.qrCode}
							width={122}
							height={122}
							alt="Qr code"
							className="hidden rounded-lg lg:block"
							unoptimized
						/>
						<div className="flex flex-col items-center lg:items-start">
							<div className="flex flex-col items-center gap-2 lg:flex-row">
								<Icon id="Iphone" width={18} height={31} className="text-primary-700" />
								<span className="font-lato text-2xl font-extrabold text-white">Baixe o App</span>
							</div>
							<span className="font-lato mb-[14px] block text-sm text-white">
								Disponível para Android e IOs
							</span>
							<div className="flex gap-1">
								<a href={app.ios.href}>
									<Image src={app.ios.src} width={140} height={48} alt={app.ios.alt} unoptimized />
								</a>
								<a href={app.android.href}>
									<Image
										src={app.android.src}
										width={159}
										height={48}
										alt={app.android.alt}
										unoptimized
									/>
								</a>
							</div>
						</div>
					</div>
				</div>
			</div>
		</Section>
	);
};

export const NewsletterSchema: SchemaObject<NewsletterProps> = {
	type: 'object',
	title: 'Newsletter - Lojas Torra',
	default: NEWSLETTER_MOCK,
	properties: {
		sectionProps: SectionSchema,
		newsletter: NewsletterContentSchema,
		app: AppBlockSchema,
	},
};
