// Example: Get Odoo server version
import { OdooClient } from '../src/client';

async function main() {
  // For version(), db, login, and password are not required (but these fields must be present).
  const client = new OdooClient({
    url: 'https://your-odoo-instance.com',
    db: '',
    login: '',
    password: '',
  });

  try {
    const version = await client.version();
    console.log('Odoo version:', version.server_version);
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
