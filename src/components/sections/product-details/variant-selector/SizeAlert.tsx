import { useUI } from '../../../../hooks/useUI';

export const SizeAlert = () => {
	const { showSizeAlert } = useUI();

	return (
		<div
			data-size-alert={showSizeAlert > 0 ? '' : undefined}
			className="hidden w-full max-w-[600px] justify-center border border-[#c21010] bg-[#fff6f6] py-1 text-center text-[#c21010] data-size-alert:flex"
		>
			Selecione um tamanho
		</div>
	);
};
