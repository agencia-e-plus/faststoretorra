import { HeaderProps, Header as HeaderComponent } from './Header';

import { HEADER_MOCK } from './header.mock'; // TODO: Remover mock

export const Header = (props: HeaderProps) => {
	return <HeaderComponent {...HEADER_MOCK} />;
};

export { HeaderSchema } from './Header';
