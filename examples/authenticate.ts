// Example: Authentication with Odoo
import { OdooClient } from '../src/client';

async function main() {
  const client = new OdooClient({
    url: 'https://your-odoo-instance.com',
    db: 'your-db',
    login: 'your-login',
    password: 'your-password',
  });

  try {
    const uid = await client.authenticate();
    if (uid) {
      console.log('Authenticated as user', uid);
    } else {
      console.log('Authentication failed');
    }
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
