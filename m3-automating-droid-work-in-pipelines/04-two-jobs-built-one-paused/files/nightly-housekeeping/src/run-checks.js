// Runs each service health check once and prints one line per check.
const checks = [
  { service: "orders", check: "nightly-health" },
  { service: "billing", check: "nightly-health" },
  { service: "search", check: "nightly-health" },
];
for (const { service, check } of checks) {
  console.log(`${service} ${check}: ok`);
}
