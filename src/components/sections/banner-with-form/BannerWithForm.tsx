import { FormEvent, RefObject, useMemo, useRef, useState } from 'react';

import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import { SUBMIT_BLACK_FRIDAY_LEAD } from '../../../queries/thirdParty/black-friday-lead';
import { Button } from '../../ui/Button';
import { Image } from '../../ui/Image';
import { RichText } from '../../ui/RichText';
import { Section, SectionProps } from '../../ui/Section';

export interface BannerWithFormBanner {
	src: string;
	alt: string;
	width: number;
	height: number;
}

export interface BannerWithFormProps {
	sectionProps: SectionProps;
	backgroundSrc: string;
	backgroundcolor?: {
		text?: string;
	};
	desktopHeight?: number;
	mobileHeight?: number;
	banner: BannerWithFormBanner;
	title: string;
	active?: {
		status?: 'sim' | 'nao';
	};
}

type FormErrors = {
	name: string;
	email: string;
	phone: string;
	cpf: string;
	pergunta: string;
	aceite: string;
};

const EMPTY_ERRORS: FormErrors = {
	name: '',
	email: '',
	phone: '',
	cpf: '',
	pergunta: '',
	aceite: '',
};

const LOADER_GIF = 'https://decoims.com/lojastorra-2/9d378260-f65b-4c97-90e8-a452055c4600/loader.gif';

interface SubmitBlackFridayLeadData {
	submitBlackFridayLead: {
		status: string;
		message: string;
	} | null;
}

interface SubmitBlackFridayLeadVariables {
	input: {
		name: string;
		email: string;
		phone: string;
		cpf: string;
		interest: string;
	};
}

interface FormInputProps {
	id: string;
	type: string;
	placeholder: string;
	inputRef: RefObject<HTMLInputElement | null>;
	error: string;
}

const FormInput = ({ id, type, placeholder, inputRef, error }: FormInputProps) => (
	<div className="flex flex-col gap-1">
		<input
			id={id}
			name={id.toUpperCase()}
			type={type}
			ref={inputRef}
			className={`font-lato placeholder:text-neutral-3 w-full rounded-xl border bg-white px-5 py-3 text-sm placeholder:text-sm ${
				error ? 'border-danger-700' : 'border-neutral-3'
			}`}
			placeholder={placeholder}
		/>
		<span className="text-danger-700 text-end text-sm leading-3">{error}</span>
	</div>
);

const dispatchLeadEvents = () => {
	const analyticsWindow = window as Window & {
		gtag?: (...args: unknown[]) => void;
		fbq?: (...args: unknown[]) => void;
		ttq?: { track: (...args: unknown[]) => void };
	};

	if (typeof analyticsWindow.gtag === 'function') {
		analyticsWindow.gtag('event', 'generate_lead', {
			event_category: 'engagement',
			event_label: 'lead',
		});
	}

	if (typeof analyticsWindow.fbq === 'function') {
		analyticsWindow.fbq('track', 'Lead');
	}

	if (typeof analyticsWindow.ttq?.track === 'function') {
		analyticsWindow.ttq.track('Lead');
	}
};

export const BannerWithForm = ({
	sectionProps,
	backgroundSrc,
	backgroundcolor,
	banner,
	title,
	active,
}: BannerWithFormProps) => {
	const nameInputRef = useRef<HTMLInputElement>(null);
	const emailInputRef = useRef<HTMLInputElement>(null);
	const phoneInputRef = useRef<HTMLInputElement>(null);
	const cpfInputRef = useRef<HTMLInputElement>(null);
	const perguntaInputRef = useRef<HTMLSelectElement>(null);
	const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
	const [feedBackMessage, setFeedBackMessage] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [submitLead] = useLazyQuery<SubmitBlackFridayLeadData, SubmitBlackFridayLeadVariables>(
		SUBMIT_BLACK_FRIDAY_LEAD,
		{
			input: { name: '', email: '', phone: '', cpf: '', interest: '' },
		},
		{ fetchOptions: { method: 'POST' } },
	);

	const headerVisibilityClass = active?.status === 'sim' ? 'block' : active?.status === 'nao' ? 'hidden' : 'hidden';

	const feedBackMessageFormatted = useMemo(() => {
		if (!feedBackMessage) return '';
		return feedBackMessage.replace(/<\w*>/g, '').replace(/<\/\w*>/g, '');
	}, [feedBackMessage]);

	const isEmailValid = () => {
		const email = emailInputRef.current?.value;
		return email?.match(/^[^@]+@[^@]+\.[^@]+$/);
	};

	const isPhoneValid = () => {
		const phone = phoneInputRef.current?.value;
		return phone?.replaceAll(/\D/g, '').length === 13;
	};

	const isCpfValid = () => {
		const cpf = cpfInputRef.current?.value;
		return cpf?.replaceAll(/\D/g, '').length === 11;
	};

	const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const name = nameInputRef.current?.value;
		const email = emailInputRef.current?.value;
		const phone = phoneInputRef.current?.value;
		const cpf = cpfInputRef.current?.value;
		const pergunta = perguntaInputRef.current?.value;
		const aceite = (document.getElementById('aceite') as HTMLInputElement | null)?.checked;

		setErrors(EMPTY_ERRORS);

		if (!name) {
			setErrors((prev) => ({ ...prev, name: 'Digite um nome válido' }));
			return;
		}
		if (!email) {
			setErrors((prev) => ({ ...prev, email: 'Digite um e-mail válido' }));
			return;
		}
		if (!phone) {
			setErrors((prev) => ({ ...prev, phone: 'Digite um telefone válido' }));
			return;
		}
		if (!cpf) {
			setErrors((prev) => ({ ...prev, cpf: 'Digite um CPF válido' }));
			return;
		}
		if (!pergunta || pergunta === '0') {
			setErrors((prev) => ({ ...prev, pergunta: 'Selecione 1 pergunta' }));
			return;
		}
		if (!aceite) {
			setErrors((prev) => ({ ...prev, aceite: 'Você precisa aceitar os termos' }));
			return;
		}
		if (!isEmailValid()) {
			setErrors((prev) => ({ ...prev, email: 'Digite um e-mail válido' }));
			return;
		}
		if (!isPhoneValid()) {
			setErrors((prev) => ({ ...prev, phone: 'Digite um telefone válido' }));
			return;
		}
		if (!isCpfValid()) {
			setErrors((prev) => ({ ...prev, cpf: 'Digite um CPF válido' }));
			return;
		}

		setIsLoading(true);

		try {
			const result = await submitLead({
				input: {
					name,
					email,
					phone,
					cpf,
					interest: pergunta,
				},
			});
			const payload = result?.submitBlackFridayLead;

			if (payload?.status === 'success') {
				setFeedBackMessage(payload.message);
				dispatchLeadEvents();
			} else {
				setFeedBackMessage(payload?.message || 'Falha ao enviar dados');
			}
		} catch {
			setFeedBackMessage('Erro ao cadastrar.');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Section {...sectionProps}>
			<div className="w-full md:h-screen" style={{ backgroundColor: backgroundcolor?.text ?? '#ffffff' }}>
				<div className={`header-bkf w-full ${headerVisibilityClass}`}>
					<div className="font-lato mx-auto flex w-full max-w-[1220px] justify-between px-5 py-3 md:py-8">
						<h1 className="text-primary-700 font-lato text-sm">Black Friday Lojas Torra</h1>
						<ul className="hidden justify-between justify-center gap-10 text-white md:flex">
							<li>
								<a href="#category-bkf">Categorias</a>
							</li>
							<li>
								<a href="#baixe-app">Baixe o APP</a>
							</li>
							<li>
								<a href="https://www.lojastorra.com.br/">Loja Virtual</a>
							</li>
							<li>
								<a href="#faq-bkf">Dúvidas Frequentes</a>
							</li>
							<li>
								<a href="#footer-bkf">Fale Conosco</a>
							</li>
						</ul>
					</div>
				</div>

				<div
					className="banner-bkf flex h-9/10 items-center py-8"
					style={{
						background: `url(${backgroundSrc}) no-repeat center center`,
						backgroundSize: 'cover',
						height: '90%',
					}}
				>
					<div className="font-lato mx-auto flex w-full max-w-[1220px] flex-col items-center gap-14 px-16 py-8 md:flex-row md:px-0">
						<div className="flex w-full flex-col items-center gap-8">
							<Image
								src={banner.src}
								width={banner.width}
								height={banner.height}
								alt={banner.alt}
								unoptimized
							/>
						</div>
						<div className="relative flex w-full flex-col gap-[18px] px-0">
							<div className="flex w-full flex-col items-center gap-8">
								{feedBackMessage !== '' ? (
									<div className="mt-5 flex w-full flex-col items-center justify-center gap-2">
										<span className="text-primary-700 font-lato text-neutral-1 text-center text-3xl font-bold">
											{feedBackMessageFormatted}
										</span>
										<span className="font-lato text-neutral-1 text-center text-sm text-white">
											Em breve você receberá mais detalhes!
										</span>
										<Button
											type="button"
											onClick={() => setFeedBackMessage('')}
											className="bg-primary-700 hover:bg-primary-700 font-lato mt-[14px] inline-flex h-11 h-12 max-h-12 w-64 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 py-4 text-center font-bold text-white transition-colors duration-150 ease-in focus:outline-none disabled:cursor-not-allowed"
										>
											Voltar
										</Button>
									</div>
								) : (
									<>
										<RichText
											content={title}
											className="font-lato text-center text-2xl font-bold text-white lg:text-left lg:text-3xl [&_strong]:font-extrabold"
										/>
										<form
											onSubmit={onSubmit}
											className="relative flex w-full flex-col gap-[18px] px-0 md:px-16"
										>
											<FormInput
												id="nome"
												type="text"
												placeholder="Ex: Adriana Silva"
												inputRef={nameInputRef}
												error={errors.name}
											/>
											<FormInput
												id="email"
												type="email"
												placeholder="seuemail@seuemail.com.br"
												inputRef={emailInputRef}
												error={errors.email}
											/>

											<div className="flex flex-col gap-1">
												<input
													id="phone"
													name="PHONE"
													type="tel"
													ref={phoneInputRef}
													className={`font-lato placeholder:text-neutral-3 w-full rounded-xl border bg-white px-5 py-3 text-sm placeholder:text-sm ${
														errors.phone ? 'border-danger-700' : 'border-neutral-3'
													}`}
													placeholder="+55 (11) 99999-9999"
													onChange={(e) => {
														let value = e.currentTarget.value.replace(/\D/g, '');
														if (value.startsWith('55')) value = value.substring(2);
														value = value.replace(
															/^(\d{0,2})(\d{0,5})(\d{0,4}).*$/,
															(_all, ddd, n1, n2) => {
																let formatted = '+55';
																if (ddd) formatted += ` (${ddd}`;
																if (ddd && ddd.length === 2) formatted += ')';
																if (n1) formatted += ` ${n1}`;
																if (n2) formatted += `-${n2}`;
																return formatted;
															},
														);
														e.currentTarget.value = value;
													}}
												/>
												<span className="text-danger-700 text-end text-sm leading-3">
													{errors.phone}
												</span>
											</div>

											<div className="flex flex-col gap-1">
												<input
													id="cpf"
													name="CPF"
													type="text"
													ref={cpfInputRef}
													className={`font-lato placeholder:text-neutral-3 w-full rounded-xl border bg-white px-5 py-3 text-sm placeholder:text-sm ${
														errors.cpf ? 'border-danger-700' : 'border-neutral-3'
													}`}
													placeholder="CPF: 000.000.000-00"
													onChange={(e) => {
														e.currentTarget.value = e.currentTarget.value
															.replace(/\D/g, '')
															.replace(
																/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2}).*$/,
																(_all, part1, part2, part3, part4) => {
																	let formatted = '';
																	if (part1) formatted += part1;
																	if (part2) formatted += `.${part2}`;
																	if (part3) formatted += `.${part3}`;
																	if (part4) formatted += `-${part4}`;
																	return formatted;
																},
															);
													}}
												/>
												<span className="text-danger-700 text-end text-sm leading-3">
													{errors.cpf}
												</span>
											</div>

											<div className="flex flex-col gap-1">
												<select
													id="pergunta"
													name="PERGUNTA_1"
													ref={perguntaInputRef}
													className={`font-lato placeholder:text-neutral-3 w-full rounded-xl border bg-white px-5 py-3 text-sm placeholder:text-sm ${
														errors.pergunta ? 'border-danger-700' : 'border-neutral-3'
													}`}
													defaultValue="0"
												>
													<option value="0">Quais informações você quer receber?</option>
													<option value="femininas">Feminino</option>
													<option value="masculinas">Masculino</option>
													<option value="infantil">Infantil</option>
													<option value="casa">Casa</option>
													<option value="todas-as-opcoes">Todas as opções</option>
												</select>
												<span className="text-danger-700 text-end text-sm leading-3">
													{errors.pergunta}
												</span>
											</div>

											<label className="font-lato text-neutral-3 flex items-start gap-2 text-sm">
												<input
													type="checkbox"
													id="aceite"
													name="ACEITE"
													className="mt-1"
													defaultChecked
												/>
												<span>
													Aceito receber comunicações da Torra. Li e concordo com as{' '}
													<a
														href="https://www.lojastorra.com.br/institucional/politica-de-privacidade"
														target="_blank"
														rel="noopener noreferrer"
														className="text-primary-700 hover:text-primary-900 underline"
													>
														Políticas de Privacidade
													</a>{' '}
													e com o{' '}
													<a
														href="https://www.lojastorra.com.br/termo-de-uso"
														target="_blank"
														rel="noopener noreferrer"
														className="text-primary-700 hover:text-primary-900 underline"
													>
														Termo de Uso
													</a>
													.
												</span>
											</label>
											<span className="text-danger-700 text-end text-sm leading-3">
												{errors.aceite}
											</span>

											<Button
												type="submit"
												disabled={isLoading}
												className={`font-lato mt-[14px] inline-flex h-11 h-12 max-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 py-4 text-center font-bold text-white transition-colors duration-150 ease-in focus:outline-none disabled:cursor-not-allowed ${
													isLoading ? 'bg-success-700' : 'bg-primary-700 hover:bg-primary-700'
												}`}
											>
												{isLoading ? (
													<img src={LOADER_GIF} alt="Carregando..." className="h-6" />
												) : (
													'Quero me inscrever'
												)}
											</Button>
										</form>
									</>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		</Section>
	);
};
