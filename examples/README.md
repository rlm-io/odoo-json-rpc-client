# Examples

This folder contains usage examples for odoo-json-rpc-client.

## Running the Examples

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root with your Odoo credentials:

```env
ODOO_URL=https://your-odoo-instance.com
ODOO_DB=your-database
ODOO_LOGIN=your-username
ODOO_PASSWORD=your-password
```

3. Build the project:

```bash
npm run build
```

4. Run an example:

```bash
npx ts-node examples/basic-usage.ts
```

## Available Examples

### [basic-usage.ts](./basic-usage.ts)

Basic CRUD operations: authenticate, search, read partners.

### [authenticate.ts](./authenticate.ts)

Different ways to authenticate with Odoo.

### [version.ts](./version.ts)

Get Odoo server version information (no authentication required).

### [search_count.ts](./search_count.ts)

Search and count records with domain filters.

### [search_read.ts](./search_read.ts)

Combined search and read operations.

### [create_write_unlink.ts](./create_write_unlink.ts)

Creating, updating, and deleting records.

### [introspection.ts](./introspection.ts)

Model introspection - getting field definitions.

## Example Patterns

### Using Environment Variables

All examples use environment variables for credentials:

```typescript
import * as dotenv from 'dotenv';
dotenv.config();

const client = new OdooClient({
  url: process.env.ODOO_URL!,
  db: process.env.ODOO_DB!,
  login: process.env.ODOO_LOGIN!,
  password: process.env.ODOO_PASSWORD!,
});
```

### TypeScript Type Safety

Examples demonstrate how to use TypeScript types:

```typescript
interface Partner {
  id: number;
  name: string;
  email: string;
}

const partners = await client.read<Partner>(
  'res.partner',
  [1, 2, 3],
  ['id', 'name', 'email']
);
```

### Error Handling

Examples show proper error handling:

```typescript
import { OdooError } from 'odoo-json-rpc-client';

try {
  const result = await client.search('res.partner', []);
} catch (error) {
  if (error instanceof OdooError) {
    console.error('Odoo error:', error.message);
  } else {
    console.error('Network error:', error);
  }
}
```

## Need Help?

- Check the [API documentation](../docs/API.md)
- Read the [usage guide](../docs/usage-guide.md)
- [Open an issue](https://github.com/rlm-io/odoo-json-rpc-client/issues) if you find a problem
