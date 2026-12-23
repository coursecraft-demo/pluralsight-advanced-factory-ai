export function sortByName(services) {
  return [...services].sort((a, b) => a.name.localeCompare(b.name));
}

export function byOwner(services, owner) {
  return services.filter((s) => !s.owner || s.owner === owner);
}
