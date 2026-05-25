import { type FormEvent, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { notifyMe } from '../../../../sdk/vtex/masterdata/notify-me';
import type { Product } from '../../../../sdk/vtex/product';
import { isValidEmail } from '../../../../sdk/format';
import { Checkbox } from '../../../ui/Checkbox';

export type OutOfStockProps = {
	product: Product;
};

export const OutOfStock = ({ product }: OutOfStockProps) => {
	const [loading, setLoading] = useState(false);
	const [errName, setErrName] = useState('');
	const [errEmail, setErrEmail] = useState('');
	const [sended, setSended] = useState(false);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const form = e.currentTarget;
		const name = (form.elements.namedItem('name') as HTMLInputElement)?.value ?? '';
		const email = (form.elements.namedItem('email') as HTMLInputElement)?.value ?? '';
		const accept = (form.elements.namedItem('accept') as HTMLInputElement)?.checked;

		const nameError = !name ? 'O nome não pode estar vazio' : '';
		const emailError = !email
			? 'O e-mail não pode estar vazio'
			: !isValidEmail(email)
				? 'Digite seu e-mail corretamente'
				: '';

		setErrName(nameError);
		setErrEmail(emailError);

		if (nameError || emailError || !accept) return;

		try {
			setLoading(true);
			await notifyMe({ product, name, email });
			setSended(true);
		} finally {
			setLoading(false);
		}
	};

	if (sended) {
		return (
			<>
				<div
					className={twMerge(
						'mt-16 flex flex-col gap-y-2',
						'[&_strong]:text-success [&_strong]:text-2xl [&_strong]:font-extrabold',
						'[&_p]:text-neutral-2 [&_p]:text-sm',
					)}
				>
					<p>
						<strong>
							<img
								src="https://torratorra.vteximg.com.br/arquivos/sucess-notifydc.gif"
								alt="Imagem"
								className="mx-auto block"
							/>
						</strong>
					</p>
					<p className="text-center">
						<strong>E-mail enviado com sucesso!</strong>
					</p>
					<p className="text-center">Avisaremos quando estiver disponível</p>
				</div>
				<button
					type="button"
					className="btn disabled:loading bg-neutral-1 hover:bg-neutral-0 mt-6 text-white transition-colors"
					onClick={() => setSended(false)}
				>
					Voltar
				</button>
			</>
		);
	}

	return (
		<form className="form-control flex flex-col justify-start gap-y-2" onSubmit={handleSubmit} noValidate>
			<span className="text-neutral-1 text-2xl font-extrabold">Produto Indisponível</span>
			<span className="text-neutral-2 text-sm">
				Preencha seus dados e te avisaremos quando estiver disponível
			</span>

			<label className="mt-6 flex flex-col gap-y-2">
				<span className="text-neutral-1 ml-2.5 block text-sm font-bold">Informe seu nome</span>
				<input
					placeholder="Ex: Seu nome"
					className={twMerge('input input-bordered outline-none!', errName && 'border-danger-700 border')}
					name="name"
					type="text"
					onInput={() => setErrName('')}
				/>
				{errName && <span className="text-danger-700 text-xs">{errName}</span>}
			</label>

			<label className="mt-4 flex flex-col gap-y-2">
				<span className="text-neutral-1 ml-2.5 block text-sm font-bold">Informe seu e-mail</span>
				<input
					placeholder="Ex: seuemail@seuemail.com.br"
					className={twMerge('input input-bordered outline-none!', errEmail && 'border-danger-700 border')}
					name="email"
					type="email"
					onInput={() => setErrEmail('')}
				/>
				{errEmail && <span className="text-danger-700 text-xs">{errEmail}</span>}
			</label>

			<label className="flex cursor-pointer items-start gap-x-2">
				<Checkbox name="accept" />

				<span className="max-w-[320px] text-sm font-semibold select-none">
					Permito o recebimento por e-mail de promoções e novidades das Lojas Torra
				</span>
			</label>

			<button
				type="submit"
				className="btn disabled:loading bg-neutral-1 hover:bg-neutral-0 mt-6 text-white transition-colors"
				disabled={loading}
			>
				Avise-me quando chegar
			</button>
		</form>
	);
};
