'use client';

import { useSession_unstable as useSession } from '@faststore/core/experimental';

export const useUser = () => {
	const session = useSession();
	const person = session?.person;
	const isLoggedIn = Boolean(person?.id);

	return {
		isLoggedIn,
		user: {
			value: isLoggedIn
				? {
						email: person?.email ?? undefined,
						givenName: person?.givenName ?? undefined,
					}
				: undefined,
		},
	};
};
