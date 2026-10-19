import { gql } from '@faststore/core/api';

export const SUBMIT_BLACK_FRIDAY_LEAD = gql(`
  mutation SubmitBlackFridayLead($input: BlackFridayLeadInput!) {
    submitBlackFridayLead(input: $input) {
      status
      message
    }
  }
`);
