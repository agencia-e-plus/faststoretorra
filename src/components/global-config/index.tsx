import { useEffect } from 'react';
import { useGlobalConfig, type GlobalConfigProps } from '../../hooks/useGlobalConfig';

export const GlobalConfig = (props: GlobalConfigProps) => {
	const { setState } = useGlobalConfig();

	useEffect(() => {
		console.log({ props });

		setState(props);
	}, [props, setState]);

	return <div data-global-config className="hidden" />;
};

export { GlobalConfigSchema } from '../../hooks/useGlobalConfig';
