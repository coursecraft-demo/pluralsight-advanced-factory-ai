export function failing(checks) {
  return checks.filter((c) => !c.ok);
}
