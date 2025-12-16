# Usage Guide

Comprehensive guide for using odoo-json-rpc-client in your projects.

## Table of Contents

- [Installation](#installation)
- [Basic Setup](#basic-setup)
- [Authentication](#authentication)
- [Working with Records](#working-with-records)
- [TypeScript Best Practices](#typescript-best-practices)
- [Error Handling](#error-handling)
- [Advanced Configuration](#advanced-configuration)
- [Common Use Cases](#common-use-cases)

## Installation

Install the package along with its peer dependency:

```bash
npm install odoo-json-rpc-client axios
```

## Basic Setup

### Creating a Client

```typescript
import { OdooClient } from 'odoo-json-rpc-client';

const client = new OdooClient({
  url: 'https://your-odoo-instance.com',
  db: 'your-database',
  login: 'admin',
  password: 'admin',
});
```

### Using Environment Variables

It's recommended to use environment variables for credentials:

```typescript
// .env file
ODOO_URL=https://your-odoo-instance.com
ODOO_DB=your-database
ODOO_LOGIN=admin
ODOO_PASSWORD=admin
```

```typescript
import { OdooClient } from 'odoo-json-rpc-client';
import * as dotenv from 'dotenv';

dotenv.config();

const client = new OdooClient({
  url: process.env.ODOO_URL!,
  db: process.env.ODOO_DB!,
  login: process.env.ODOO_LOGIN!,
  password: process.env.ODOO_PASSWORD!,
});
```

## Authentication

### Manual Authentication

```typescript
const uid = await client.authenticate();
if (!uid) {
  throw new Error('Authentication failed');
}
console.log('Authenticated as user', uid);
```

### Auto-Authentication

The client automatically authenticates when you call methods that require authentication:

```typescript
// No need to call authenticate() manually
const partners = await client.search('res.partner', []);
```

### Checking Authentication Status

```typescript
if (client.isAuthenticated()) {
  console.log('Already authenticated as user', client.getUid());
} else {
  await client.authenticate();
}
```

## Working with Records

### Searching Records

#### Simple Search

```typescript
const partnerIds = await client.search('res.partner', [
  ['is_company', '=', true]
]);
```

#### Search with Options

```typescript
const partnerIds = await client.search(
  'res.partner',
  [['customer_rank', '>', 0]],
  {
    limit: 100,
    offset: 0,
    order: 'name ASC'
  }
);
```

#### Complex Domain Filters

```typescript
// AND condition (default)
const ids = await client.search('res.partner', [
  ['is_company', '=', true],
  ['country_id.code', '=', 'US']
]);

// OR condition
const ids = await client.search('res.partner', [
  '|',
  ['email', 'ilike', '@gmail.com'],
  ['email', 'ilike', '@yahoo.com']
]);

// Nested conditions
const ids = await client.search('res.partner', [
  '&',
  ['is_company', '=', true],
  '|',
  ['country_id.code', '=', 'US'],
  ['country_id.code', '=', 'CA']
]);
```

### Reading Records

#### Read Specific Fields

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

#### Read All Fields

```typescript
const partners = await client.read('res.partner', [1, 2, 3]);
// Returns all fields for the records
```

### Search and Read Combined

```typescript
interface Product {
  id: number;
  name: string;
  list_price: number;
  default_code: string;
}

const products = await client.searchRead<Product>(
  'product.product',
  [['sale_ok', '=', true]],
  ['id', 'name', 'list_price', 'default_code'],
  { limit: 50 }
);
```

### Creating Records

#### Simple Create

```typescript
const partnerId = await client.create('res.partner', {
  name: 'New Company',
  email: 'contact@newcompany.com',
  is_company: true,
});
```

#### Create with Relations

```typescript
const orderId = await client.create('sale.order', {
  partner_id: 123,
  date_order: new Date().toISOString(),
  order_line: [
    [0, 0, {  // Create new line
      product_id: 45,
      product_uom_qty: 2,
      price_unit: 100.0,
    }],
    [0, 0, {  // Create another line
      product_id: 46,
      product_uom_qty: 1,
      price_unit: 50.0,
    }]
  ],
});
```

### Updating Records

#### Update Single Record

```typescript
await client.write('res.partner', [123], {
  phone: '+1234567890',
  email: 'newemail@company.com',
});
```

#### Update Multiple Records

```typescript
await client.write('res.partner', [1, 2, 3], {
  active: true,
  category_id: [[6, 0, [5, 6]]], // Set many2many relation
});
```

### Deleting Records

```typescript
await client.unlink('res.partner', [123, 124]);
```

### Counting Records

```typescript
const companyCount = await client.searchCount('res.partner', [
  ['is_company', '=', true]
]);
console.log(`Total companies: ${companyCount}`);
```

## TypeScript Best Practices

### Define Interfaces for Models

```typescript
// Define clear interfaces for your models
interface ResPartner {
  id: number;
  name: string;
  email: string;
  phone: string;
  is_company: boolean;
  country_id: [number, string] | false;
  child_ids: number[];
}

// Use them for type safety
const partners = await client.searchRead<ResPartner>(
  'res.partner',
  [['is_company', '=', true]],
  ['id', 'name', 'email', 'phone', 'is_company', 'country_id', 'child_ids']
);

// TypeScript will enforce types
partners.forEach(partner => {
  console.log(partner.name.toUpperCase()); // OK
  console.log(partner.invalid); // TypeScript error
});
```

### Partial Types for Updates

```typescript
type PartnerUpdate = Partial<Pick<ResPartner, 'email' | 'phone' | 'name'>>;

const updates: PartnerUpdate = {
  email: 'new@email.com',
  phone: '+1234567890'
};

await client.write('res.partner', [1], updates);
```

### Union Types for Odoo Fields

```typescript
interface SaleOrder {
  id: number;
  name: string;
  state: 'draft' | 'sent' | 'sale' | 'done' | 'cancel';
  partner_id: [number, string];
  amount_total: number;
}
```

## Error Handling

### Basic Error Handling

```typescript
import { OdooError } from 'odoo-json-rpc-client';

try {
  const partner = await client.create('res.partner', {
    name: 'Test Partner',
  });
} catch (error) {
  if (error instanceof OdooError) {
    console.error('Odoo error:', error.message);
    console.error('Error code:', error.code);
    
    // Handle specific error codes
    if (error.code === 403) {
      console.error('Access denied');
    }
  } else {
    console.error('Network or other error:', error);
  }
}
```

### Handling Validation Errors

```typescript
try {
  await client.create('res.partner', {
    // Missing required field 'name'
    email: 'test@example.com',
  });
} catch (error) {
  if (error instanceof OdooError) {
    // error.data may contain field-specific validation errors
    console.error('Validation error:', error.data);
  }
}
```

### Custom Error Handler

```typescript
async function safeOdooCall<T>(
  operation: () => Promise<T>,
  fallback?: T
): Promise<T | undefined> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof OdooError) {
      console.error('Odoo error:', error.message);
    } else {
      console.error('Unexpected error:', error);
    }
    return fallback;
  }
}

// Usage
const partners = await safeOdooCall(
  () => client.search('res.partner', []),
  []
);
```

## Advanced Configuration

### Debug Mode

Enable debug logging to see all requests and responses:

```typescript
const client = new OdooClient({
  url: 'https://your-odoo-instance.com',
  db: 'your-database',
  login: 'admin',
  password: 'admin',
  options: {
    debug: true, // Logs all requests/responses to console
  }
});
```

### Custom Timeout

```typescript
const client = new OdooClient({
  url: 'https://your-odoo-instance.com',
  db: 'your-database',
  login: 'admin',
  password: 'admin',
  options: {
    timeoutMs: 10000, // 10 seconds
  }
});
```

### Self-Signed Certificates (Node.js)

```typescript
import https from 'https';

const client = new OdooClient({
  url: 'https://your-odoo-instance.com',
  db: 'your-database',
  login: 'admin',
  password: 'admin',
  options: {
    agent: new https.Agent({
      rejectUnauthorized: false, // Accept self-signed certificates
    }),
  }
});
```

### Using a Proxy (Node.js)

```typescript
import { HttpsProxyAgent } from 'https-proxy-agent';

const client = new OdooClient({
  url: 'https://your-odoo-instance.com',
  db: 'your-database',
  login: 'admin',
  password: 'admin',
  options: {
    agent: new HttpsProxyAgent('http://proxy.company.com:8080'),
  }
});
```

## Common Use Cases

### Pagination

```typescript
async function getAllPartners() {
  const pageSize = 100;
  let offset = 0;
  const allPartners = [];

  while (true) {
    const partners = await client.searchRead(
      'res.partner',
      [],
      ['id', 'name'],
      { limit: pageSize, offset }
    );

    if (partners.length === 0) break;

    allPartners.push(...partners);
    offset += pageSize;

    if (partners.length < pageSize) break; // Last page
  }

  return allPartners;
}
```

### Bulk Operations

```typescript
async function bulkUpdatePrices(updates: { id: number; price: number }[]) {
  for (const update of updates) {
    await client.write('product.product', [update.id], {
      list_price: update.price,
    });
  }
}
```

### Checking Access Rights

```typescript
async function canUserCreatePartner(): Promise<boolean> {
  try {
    return await client.executeKw<boolean>(
      'res.partner',
      'check_access_rights',
      ['create'],
      { raise_exception: false }
    );
  } catch {
    return false;
  }
}
```

### Getting Model Fields

```typescript
async function getModelFields(model: string) {
  const fields = await client.fieldsGet(model, ['string', 'type', 'required']);
  
  // Format for display
  Object.entries(fields).forEach(([fieldName, fieldInfo]: [string, any]) => {
    console.log(`${fieldName}: ${fieldInfo.string} (${fieldInfo.type})`);
  });
}
```

### Searching Related Records

```typescript
// Get all orders for a specific partner
const orderIds = await client.search('sale.order', [
  ['partner_id', '=', 123]
]);

// Get partners from a specific country
const partnerIds = await client.search('res.partner', [
  ['country_id.code', '=', 'US']
]);
```

### Working with Dates

```typescript
// Search orders created today
const today = new Date();
today.setHours(0, 0, 0, 0);

const orderIds = await client.search('sale.order', [
  ['create_date', '>=', today.toISOString()]
]);

// Date range search
const startDate = '2025-01-01';
const endDate = '2025-12-31';

const orderIds = await client.search('sale.order', [
  ['date_order', '>=', startDate],
  ['date_order', '<=', endDate]
]);
```

### Custom Method Calls

```typescript
// Call a custom method on a model
const result = await client.executeKw(
  'res.partner',
  'custom_method_name',
  [arg1, arg2],
  { kwarg1: value1 }
);

// Call action method
await client.executeKw(
  'sale.order',
  'action_confirm',
  [[orderId]] // IDs must be in an array
);
```

## Next Steps

- Review the [API Reference](./API.md) for complete method documentation
- Check out the [examples](../examples/) folder for more code samples
- Read the [Odoo External API Documentation](https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html)

## Need Help?

- [Open an issue](https://github.com/rlm-io/odoo-json-rpc-client/issues) on GitHub
- Check existing [examples](../examples/)
- Review the [Contributing Guide](../CONTRIBUTING.md) if you want to help improve this library
