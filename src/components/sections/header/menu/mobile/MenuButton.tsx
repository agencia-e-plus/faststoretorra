import { useUI } from '../../../../../hooks/useUI';
import { Button } from '../../../../ui/Button';
import { Icon } from '../../../../ui/Icon';

export const MenuButton = () => {
	const { setMenuVisible, menuVisible, closeAll } = useUI();

	const onClick = () => {
		closeAll();
		setMenuVisible(!menuVisible);
	};

	return (
		<Button className="btn btn-circle btn-sm btn-ghost" aria-label="Abrir menu" onClick={onClick}>
			<Icon id={menuVisible ? 'XMark' : 'Bars3'} height={23} width={23} strokeWidth={0.01} />
		</Button>
	);
};
