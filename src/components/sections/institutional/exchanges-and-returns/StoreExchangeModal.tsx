import { Image } from '../../../ui/Image';
import { Modal } from '../../../ui/Modal';
import { EXCHANGES_AND_RETURNS_IMAGES, FIND_STORE_URL, actionButtonClassName } from './exchanges-and-returns.constants';

export interface StoreExchangeModalProps {
	open: boolean;
	onClose: () => void;
}

export const StoreExchangeModal = ({ open, onClose }: StoreExchangeModalProps) => {
	return (
		<Modal
			open={open}
			onClose={onClose}
			className="font-lato z-[60] pt-[30px] [&_.modal-box]:max-h-[90vh] [&_.modal-box]:w-[calc(100%-1.5rem)] [&_.modal-box]:max-w-[900px] [&_.modal-box]:overflow-hidden [&_.modal-box]:rounded-lg [&_.modal-box]:bg-transparent [&_.modal-box]:shadow-none"
		>
			<div className="border-primary-700 relative w-full overflow-hidden rounded-lg border-2 bg-white p-6 text-center md:p-6 lg:p-8">
				<div className="my-auto flex w-full flex-col items-center justify-center px-0 pb-10 text-center">
					<h2 className="m-0">
						<strong className="text-primary-700 flex px-8 pt-5 text-[23px]">
							PASSO A PASSO PARA TROCAS NA LOJA FÍSICA
						</strong>
					</h2>
					<p className="my-auto w-full px-0 pb-10 text-center sm:px-[46px]">
						Você pode fazer a troca de suas peças em qualquer uma de nossas lojas físicas, dentro do prazo
						de até 30 dias corridos após o recebimento do pedido.
					</p>
					<div className="relative flex w-full flex-row flex-wrap items-start justify-center gap-x-4 pb-10 lg:flex-row lg:flex-nowrap lg:items-start">
						{EXCHANGES_AND_RETURNS_IMAGES.storeSteps.map((step) => (
							<div key={step.alt} className="flex w-36 flex-col items-center">
								<Image
									unoptimized
									className="rounded-full"
									src={step.src}
									alt={step.alt}
									width={60}
									height={60}
								/>
								<p className="pt-5 text-sm">{step.text}</p>
							</div>
						))}
					</div>
					<h4 className="m-0 flex pb-8 text-[23px] text-black">Aproveite a sua peça nova.</h4>
					<a
						className={`${actionButtonClassName} w-full max-w-[250px] px-3`}
						href={FIND_STORE_URL}
						target="_blank"
						rel="noopener"
					>
						Confira o endereço das lojas
					</a>
				</div>
				<button
					type="button"
					className="absolute top-2 right-2 cursor-pointer p-2"
					aria-label="Fechar modal"
					onClick={onClose}
				>
					<Image
						unoptimized
						className="rounded-[10px]"
						src={EXCHANGES_AND_RETURNS_IMAGES.modalClose}
						alt="Fechar"
						width={25}
						height={16}
					/>
				</button>
			</div>
		</Modal>
	);
};
