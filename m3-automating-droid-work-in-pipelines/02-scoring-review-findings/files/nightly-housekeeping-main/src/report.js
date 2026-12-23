import { summarize } from './status.js';

// Builds the line posted to the team channel each night.
export function formatReport(checks) {
  const { total, failing } = summarize(checks);
  return `${failing} of ${total} checks failing`;
}
