export function summarize(checks) {
  const failing = checks.filter((c) => !c.ok);
  return { total: checks.length, failing: failing.length };
}
