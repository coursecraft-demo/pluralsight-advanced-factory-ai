export function byOwner(services, owner) {
  return services.filter((s) => s.owner === owner);
}
