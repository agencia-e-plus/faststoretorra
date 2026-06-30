import { Container as ContainerComponent, ContainerProps } from './Container';

export const Container = (props: ContainerProps) => {
	return <ContainerComponent {...props} />;
};

export { ContainerSchema } from './Container';
