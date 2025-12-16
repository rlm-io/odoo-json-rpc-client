// Example: search_read usage
import { OdooClient } from '../src/client';

async function main() {
  const client = new OdooClient({
    url: 'https://your-odoo-instance.com',
    db: 'your-db',
    login: 'your-login',
    password: 'your-password',
  });

  try {
    await client.authenticate();
    const partners = await client.searchRead(
      'res.partner',
      [['is_company', '=', true]],
      ['id', 'name', 'email'],
      { limit: 5 }
    );
    console.log('Company partners:', partners);
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
