import { ReactNode, useState } from 'react';
import { Icon } from '../../../ui/Icon';

export interface IframeModalProps {
	children: ReactNode;
	iframeUrl: string;
}

export const IframeModal = ({ children, iframeUrl }: IframeModalProps) => {
	const [iframeOpen, setIframeOpen] = useState(false);

	return (
		<>
			<button
				type="button"
				className="font-lato absolute -bottom-1 left-12 cursor-pointer"
				onClick={() => setIframeOpen((open) => !open)}
			>
				{children}
			</button>
			{iframeOpen && (
				<div className="z-modal font-lato fixed inset-0 flex items-center justify-center bg-black/50">
					<div className="border-primary-700 relative mx-3 h-full max-h-screen w-full max-w-4xl rounded-lg border-2 bg-white p-0">
						<iframe className="h-full w-full" src={iframeUrl} title="Fale conosco" />
						<button
							type="button"
							className="absolute top-2 right-2 cursor-pointer p-2"
							onClick={() => setIframeOpen(false)}
						>
							<Icon className="text-primary" id="XMark" height={20} width={20} />
						</button>
					</div>
				</div>
			)}
		</>
	);
};
