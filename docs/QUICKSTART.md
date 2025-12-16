# Quick Start Example

This is a simple example to get you started with `odoo-json-rpc-client`.

## Installation

```bash
npm install odoo-json-rpc-client axios
```

## Basic Usage

```typescript
import { OdooClient } from 'odoo-json-rpc-client';

async function main() {
  // Create client
  const client = new OdooClient({
    url: 'https://demo.odoo.com',
    db: 'demo',
    login: 'admin',
    password: 'admin',
  });

  try {
    // Authenticate
    const uid = await client.authenticate();
    console.log('✅ Authenticated as user:', uid);

    // Get version
    const version = await client.version();
    console.log('📦 Odoo version:', version.server_version);

    // Search for partners
    const partnerIds = await client.search(
      'res.partner',
      [['is_company', '=', true]],
      { limit: 5 }
    );
    console.log('🔍 Found partner IDs:', partnerIds);

    // Read partner data
    interface Partner {
      id: number;
      name: string;
      email: string;
    }

    const partners = await client.read<Partner>(
      'res.partner',
      partnerIds,
      ['id', 'name', 'email']
    );

    console.log('👥 Partners:');
    partners.forEach(p => {
      console.log(`  - ${p.name} (${p.email || 'no email'})`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

main();
```

## Next Steps

- Read the [full documentation](https://github.com/rlm-io/odoo-json-rpc-client#readme)
- Check out more [examples](https://github.com/rlm-io/odoo-json-rpc-client/tree/main/examples)
- Review the [API reference](https://github.com/rlm-io/odoo-json-rpc-client/blob/main/docs/API.md)
