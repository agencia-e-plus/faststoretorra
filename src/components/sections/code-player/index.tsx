import { CodePlayer as CodePlayerComponent, type CodePlayerProps } from './CodePlayer';

export const CodePlayer = (props: CodePlayerProps) => {
	return <CodePlayerComponent {...props} />;
};

export { CodePlayerSchema } from './CodePlayer';
