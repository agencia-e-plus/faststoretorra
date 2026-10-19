import { submitBlackFridayLead, type BlackFridayLead } from '../../../sdk/salesforce/marketing-cloud';

export const blackFridayLeadResolver = {
	Mutation: {
		submitBlackFridayLead: async (_: unknown, args: { input: BlackFridayLead }) => {
			return submitBlackFridayLead(args.input);
		},
	},
};
