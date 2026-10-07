import { gql } from '@faststore/core/api';

export const CAPTURE_EMAIL_LEAD_MUTATION = gql(`
  mutation CaptureEmailLead($input: EmailLeadInput!) {
    captureEmailLead(input: $input) {
      success
      error
    }
  }
`);
