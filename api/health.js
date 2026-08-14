import { noStore } from './_security.js';

export default function handler(req, res) {
  noStore(res);
  return res.status(200).json({ status: 'ok', databaseConfigured: Boolean(process.env.DATABASE_URL) });
}
