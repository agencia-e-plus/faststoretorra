import { useSession_unstable } from '../faststore/experimental';

export const useUser = () => {
	const { person } = useSession_unstable();
	return { user: { value: person } };
};
