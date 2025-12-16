// Example: create, write, and unlink usage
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
    // Create a new partner
    const newId = await client.create('res.partner', { name: 'Test Partner' });
    console.log('Created partner with id:', newId);

    // Update the partner
    await client.write('res.partner', [newId], { name: 'Updated Partner' });
    console.log('Updated partner name');

    // Delete the partner
    await client.unlink('res.partner', [newId]);
    console.log('Deleted partner');
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
