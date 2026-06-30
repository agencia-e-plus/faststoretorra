import { LinkTree as LinkTreeComponent, LinkTreeProps } from './LinkTree';

export const LinkTree = (props: LinkTreeProps) => {
	return <LinkTreeComponent {...props} />;
};

export { LinkTreeSchema } from './LinkTree';
