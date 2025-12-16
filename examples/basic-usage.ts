// examples/basic-usage.ts
/**
 * Basic usage example for OdooClient
 */
import { OdooClient } from '../src/client';

async function main() {
  const client = new OdooClient({
    url: 'https://your-odoo-instance.com',
    db: 'your-db',
    login: 'your-login',
    password: 'your-password',
    options: { debug: true },
  });

  try {
    // Authenticate
    const uid = await client.authenticate();
    if (!uid) throw new Error('Authentication failed');
    console.log('Authenticated as user', uid);

    // Get version
    const version = await client.version();
    console.log('Odoo version:', version.server_version);

    // Search partners
    const partnerIds = await client.search('res.partner', [['is_company', '=', true]], {
      limit: 5,
    });
    console.log('Company partner IDs:', partnerIds);

    // Read partner data
    const partners = await client.read<{ id: number; name: string }>('res.partner', partnerIds, [
      'id',
      'name',
    ]);
    console.log('Partners:', partners);
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
