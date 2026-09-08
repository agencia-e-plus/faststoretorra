import { useUI } from '../../../../hooks/useUI';

export const SizeAlert = () => {
	const { showSizeAlert } = useUI();

	return (
		<div
			data-size-alert={showSizeAlert > 0 ? '' : undefined}
			className="border-danger-700 bg-danger-100 text-danger-700 hidden w-full max-w-xl justify-center border py-1 text-center data-size-alert:flex"
		>
			Selecione um tamanho
		</div>
	);
};
