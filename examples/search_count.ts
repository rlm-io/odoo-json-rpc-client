// Example: search_count usage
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
    const count = await client.searchCount('res.partner', [['is_company', '=', true]]);
    console.log('Number of company partners:', count);
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
