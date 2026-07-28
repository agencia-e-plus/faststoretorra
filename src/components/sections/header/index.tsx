import { HeaderProps, Header as HeaderComponent } from './Header';

export const Header = (props: HeaderProps) => {
	return <HeaderComponent {...props} />;
};

export type { HeaderProps } from './Header';
export { HeaderSchema } from './Header';
