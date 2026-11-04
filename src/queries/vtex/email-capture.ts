import { gql } from '@faststore/core/api';

export const CAPTURE_EMAIL_LEAD_MUTATION = gql(`
  mutation CaptureEmailLead($input: EmailLeadInput!) {
    captureEmailLead(input: $input) {
      success
      error
    }
  }
`);

export const EMAIL_CAPTURE_DEVICE_STATUS_QUERY = gql(`
  query EmailCaptureDeviceStatus($fingerprint: String!, $campaignId: String!) {
    emailCaptureDeviceStatus(fingerprint: $fingerprint, campaignId: $campaignId) {
      captured
      capturedAt
    }
  }
`);
