// examples/introspection.ts
/**
 * Example: Odoo model inspection and introspection (fields_get, default_get, name_get, name_search)
 * @see: https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#inspection-and-introspection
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
    await client.authenticate();

    // 1. Get field definitions for 'res.partner'
    const fields = await client.fieldsGet('res.partner', ['string', 'type', 'required']);
    console.log('Field definitions for res.partner:', fields);

    // 2. Get default values for fields when creating a new partner
    const defaultValues = await client.executeKw<Record<string, any>>(
      'res.partner',
      'default_get',
      [['name', 'email']]
    );
    console.log('Default values for name/email:', defaultValues);

    // 3. Get display names for specific partner IDs
    const nameGet = await client.executeKw<[number, string][]>('res.partner', 'name_get', [
      [1, 2, 3],
    ]);
    console.log('Display names for partners 1,2,3:', nameGet);

    // 4. Search for partners by name (name_search)
    const nameSearch = await client.executeKw<[number, string][]>('res.partner', 'name_search', [
      'Agrolait',
      [],
    ]);
    console.log('Partners matching "Agrolait":', nameSearch);
  } catch (err) {
    console.error('Odoo error:', err);
  }
}

main();
