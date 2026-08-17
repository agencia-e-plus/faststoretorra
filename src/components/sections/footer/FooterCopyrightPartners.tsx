import { Icon } from '../../ui/Icon';

const DEFAULT_COPYRIGHT = (
	<>
		<span className="font-semibold">Magazine Torra Torra LTDA</span> | CNPJ: 22.685.030/0001-11
	</>
);

export interface FooterCopyrightPartnersProps {
	copyrightNotice?: string;
}

export const FooterCopyrightPartners = (props: FooterCopyrightPartnersProps) => {
	const { copyrightNotice } = props;
	return (
		<div className="bg-neutral-5 mt-[21px] flex w-full flex-col items-center justify-center gap-2 py-4 lg:mt-0 lg:flex-row lg:gap-14">
			<span className="font-lato text-neutral-1 text-sm">
				{copyrightNotice?.trim() ? copyrightNotice : DEFAULT_COPYRIGHT}
			</span>
			<div className="flex gap-4">
				<a
					href="https://www.agenciaeplus.com.br/"
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Agência E-Plus - desenvolvido por (abre em nova aba)"
				>
					<Icon id="EPlus" width={110} height={20} />
				</a>
				<a
					href="https://www.vtex.com/pt-br/"
					target="_blank"
					rel="noopener noreferrer"
					aria-label="VTEX - plataforma de e-commerce (abre em nova aba)"
				>
					<Icon id="Vtex" width={60} height={21} />
				</a>
			</div>
		</div>
	);
};
