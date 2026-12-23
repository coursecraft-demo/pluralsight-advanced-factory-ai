export function summarize(results) {
  // Count the checks that are not passing.
  const failing = results.filter((c) => c.ok);
  return { total: results.length, failing: failing.length };
}
