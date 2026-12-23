export function listServices(db) {
  return db.prepare('SELECT id, name, url, owner FROM services ORDER BY name').all();
}