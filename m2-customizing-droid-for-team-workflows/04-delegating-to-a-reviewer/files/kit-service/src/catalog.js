// Globomantics' service catalog: every internal service, its URL and its owner.
export function listServices(db) {
  return db.prepare('SELECT id, name, url, owner FROM services ORDER BY name').all();
}
