import { useEffect } from 'react';
import { useGlobalConfig, type GlobalConfigProps } from '../../../hooks/useGlobalConfig';
import { parseMoneyValue } from '../../../sdk/format';

export const GlobalConfig = (props: GlobalConfigProps) => {
	const { setState } = useGlobalConfig();

	useEffect(() => {
		setState({
			...props,
			freeShippingTarget: parseMoneyValue(props.freeShippingTarget),
			pixDiscount: parseMoneyValue(props.pixDiscount) ?? 0,
		});
	}, [props, setState]);

	return <div data-global-config className="hidden" />;
};

export { GlobalConfigSchema } from '../../../hooks/useGlobalConfig';
