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
		<Button className="grid h-8 w-8 place-items-center rounded-full p-1" aria-label="Abrir menu" onClick={onClick}>
			<Icon id={menuVisible ? 'XMark' : 'Bars3'} height={23} width={23} strokeWidth={0.01} />
		</Button>
	);
};
