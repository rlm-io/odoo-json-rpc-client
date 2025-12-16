# API Reference

Complete API reference for odoo-json-rpc-client.

## Table of Contents

- [OdooClient Class](#odooclient-class)
- [Configuration](#configuration)
- [Authentication Methods](#authentication-methods)
- [Server Information](#server-information)
- [CRUD Operations](#crud-operations)
- [Model Introspection](#model-introspection)
- [Error Classes](#error-classes)
- [Type Definitions](#type-definitions)

## OdooClient Class

Main class for interacting with Odoo's JSON-RPC API.

### Constructor

```typescript
new OdooClient(config: ConfigOptions)
```

Creates a new OdooClient instance.

**Parameters:**

- `config` (ConfigOptions): Configuration object with connection details

**Example:**

```typescript
const client = new OdooClient({
  url: 'https://your-odoo-instance.com',
  db: 'your-database',
  login: 'admin',
  password: 'admin',
  options: {
    debug: false,
    timeoutMs: 3000,
  }
});
```

---

## Configuration

### ConfigOptions

```typescript
interface ConfigOptions {
  url: string;
  db: string;
  login: string;
  password: string;
  options?: {
    debug?: boolean;
    timeoutMs?: number;
    agent?: any; // HttpAgent | HttpsAgent (Node.js only)
  };
}
```

**Properties:**

| Property | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `url` | string | Yes | - | Odoo server URL (trailing slashes removed automatically) |
| `db` | string | Yes | - | Database name |
| `login` | string | Yes | - | Username |
| `password` | string | Yes | - | Password |
| `options.debug` | boolean | No | false | Enable debug logging of requests/responses |
| `options.timeoutMs` | number | No | 3000 | Request timeout in milliseconds |
| `options.agent` | any | No | undefined | Custom HTTP/HTTPS agent (Node.js only) |

---

## Authentication Methods

### authenticate()

```typescript
authenticate(reqId?: number): Promise<number | false>
```

Authenticates the user and retrieves the user ID.

**Parameters:**

- `reqId` (number, optional): Custom request ID for tracking

**Returns:**

- `Promise<number | false>`: User ID on success, false on failure

**Throws:**

- `OdooError`: If Odoo returns an error
- `Error`: If request fails

**Example:**

```typescript
const uid = await client.authenticate();
if (uid) {
  console.log('Authenticated as user', uid);
} else {
  console.error('Authentication failed');
}
```

---

### isAuthenticated()

```typescript
isAuthenticated(): boolean
```

Checks if the client is currently authenticated.

**Returns:**

- `boolean`: true if authenticated, false otherwise

**Example:**

```typescript
if (client.isAuthenticated()) {
  // Proceed with operations
}
```

---

### getUid()

```typescript
getUid(): number | false
```

Returns the current user ID.

**Returns:**

- `number | false`: User ID if authenticated, false otherwise

**Example:**

```typescript
const uid = client.getUid();
console.log('Current user ID:', uid);
```

---

## Server Information

### version()

```typescript
version(reqId?: number): Promise<OdooVersionInfo>
```

Retrieves Odoo server version information. **No authentication required**.

**Parameters:**

- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<OdooVersionInfo>`: Server version information

**Example:**

```typescript
const version = await client.version();
console.log('Server version:', version.server_version);
console.log('Protocol version:', version.protocol_version);
```

**OdooVersionInfo type:**

```typescript
{
  server_version: string;          // e.g., "16.0"
  server_version_info: [number, number, number, string, number]; // e.g., [16, 0, 0, "final", 0]
  server_serie: string;            // e.g., "16.0"
  protocol_version: number;        // e.g., 1
}
```

---

## CRUD Operations

### search()

```typescript
search(
  model: string,
  domain: any[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<number[]>
```

Searches for records matching the domain criteria and returns their IDs.

**Parameters:**

- `model` (string): Odoo model name (e.g., "res.partner")
- `domain` (any[]): Search domain (array of criteria)
- `kwargs` (object, optional): Additional options (limit, offset, order)
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<number[]>`: Array of record IDs

**Example:**

```typescript
const ids = await client.search('res.partner', [
  ['is_company', '=', true],
  ['country_id.code', '=', 'US']
], {
  limit: 100,
  offset: 0,
  order: 'name ASC'
});
```

**Domain Syntax:**

```typescript
// Simple conditions
[['field', 'operator', value]]

// Multiple conditions (AND by default)
[['field1', '=', 'value1'], ['field2', '>', 10]]

// OR conditions
['|', ['field1', '=', 'value1'], ['field2', '=', 'value2']]

// Complex nested conditions
['&', ['is_company', '=', true], ['|', ['active', '=', true], ['id', '>', 100]]]
```

---

### searchCount()

```typescript
searchCount(
  model: string,
  domain: any[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<number>
```

Counts records matching the domain criteria.

**Parameters:**

- `model` (string): Odoo model name
- `domain` (any[]): Search domain
- `kwargs` (object, optional): Additional options
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<number>`: Count of matching records

**Example:**

```typescript
const count = await client.searchCount('res.partner', [
  ['is_company', '=', true]
]);
console.log(`Found ${count} companies`);
```

---

### read()

```typescript
read<T = any>(
  model: string,
  ids: number[],
  fields?: string[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<T[]>
```

Reads records by their IDs.

**Type Parameters:**

- `T`: Type of the returned records (default: any)

**Parameters:**

- `model` (string): Odoo model name
- `ids` (number[]): Array of record IDs to read
- `fields` (string[], optional): Fields to retrieve (all fields if omitted)
- `kwargs` (object, optional): Additional options
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<T[]>`: Array of record objects

**Example:**

```typescript
interface Partner {
  id: number;
  name: string;
  email: string;
  phone: string;
}

const partners = await client.read<Partner>(
  'res.partner',
  [1, 2, 3],
  ['id', 'name', 'email', 'phone']
);

partners.forEach(p => {
  console.log(p.name, p.email);
});
```

---

### searchRead()

```typescript
searchRead<T = any>(
  model: string,
  domain: any[],
  fields?: string[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<T[]>
```

Combines search and read in a single operation.

**Type Parameters:**

- `T`: Type of the returned records (default: any)

**Parameters:**

- `model` (string): Odoo model name
- `domain` (any[]): Search domain
- `fields` (string[], optional): Fields to retrieve
- `kwargs` (object, optional): Additional options (limit, offset, order)
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<T[]>`: Array of record objects

**Example:**

```typescript
interface Product {
  id: number;
  name: string;
  list_price: number;
  qty_available: number;
}

const products = await client.searchRead<Product>(
  'product.product',
  [['sale_ok', '=', true]],
  ['id', 'name', 'list_price', 'qty_available'],
  { limit: 50, order: 'name ASC' }
);
```

---

### create()

```typescript
create(
  model: string,
  values: Record<string, any>,
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<number>
```

Creates a new record.

**Parameters:**

- `model` (string): Odoo model name
- `values` (object): Field values for the new record
- `kwargs` (object, optional): Additional options
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<number>`: ID of the created record

**Example:**

```typescript
const partnerId = await client.create('res.partner', {
  name: 'New Company Ltd.',
  email: 'contact@newcompany.com',
  is_company: true,
  phone: '+1234567890',
  country_id: 233, // USA
});

console.log('Created partner with ID:', partnerId);
```

---

### write()

```typescript
write(
  model: string,
  ids: number[],
  values: Record<string, any>,
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<true>
```

Updates existing records.

**Parameters:**

- `model` (string): Odoo model name
- `ids` (number[]): Array of record IDs to update
- `values` (object): Field values to update
- `kwargs` (object, optional): Additional options
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<true>`: Always returns true on success

**Throws:**

- `OdooError`: If update fails

**Example:**

```typescript
const success = await client.write('res.partner', [1, 2, 3], {
  phone: '+9876543210',
  active: true,
});

console.log('Update successful:', success); // true
```

---

### unlink()

```typescript
unlink(
  model: string,
  ids: number[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<true>
```

Deletes records.

**Parameters:**

- `model` (string): Odoo model name
- `ids` (number[]): Array of record IDs to delete
- `kwargs` (object, optional): Additional options
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<true>`: Always returns true on success

**Throws:**

- `OdooError`: If deletion fails

**Example:**

```typescript
const success = await client.unlink('res.partner', [123, 124, 125]);
console.log('Deletion successful:', success); // true
```

---

## Model Introspection

### fieldsGet()

```typescript
fieldsGet(
  model: string,
  attributes?: string[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<any>
```

Retrieves field definitions for a model.

**Parameters:**

- `model` (string): Odoo model name
- `attributes` (string[], optional): Specific attributes to retrieve
- `kwargs` (object, optional): Additional options
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<any>`: Object with field definitions

**Example:**

```typescript
const fields = await client.fieldsGet('res.partner', ['string', 'type', 'required']);

console.log(fields.name);
// {
//   string: 'Name',
//   type: 'char',
//   required: true
// }
```

---

### executeKw()

```typescript
executeKw<T = any>(
  model: string,
  method: string,
  args: any[],
  kwargs?: Record<string, any>,
  reqId?: number
): Promise<T>
```

Generic method to execute any Odoo model method.

**Type Parameters:**

- `T`: Expected return type (default: any)

**Parameters:**

- `model` (string): Odoo model name
- `method` (string): Method name to execute
- `args` (any[]): Positional arguments
- `kwargs` (object, optional): Keyword arguments
- `reqId` (number, optional): Custom request ID

**Returns:**

- `Promise<T>`: Method result

**Example:**

```typescript
// Call a custom method
const result = await client.executeKw<number>(
  'res.partner',
  'name_search',
  ['Acme'],
  { limit: 5 }
);

// Call check_access_rights
const hasAccess = await client.executeKw<boolean>(
  'sale.order',
  'check_access_rights',
  ['read'],
  { raise_exception: false }
);
```

---

## Static Methods

### getNextReqId()

```typescript
static getNextReqId(): number
```

Returns the next sequential request ID.

**Returns:**

- `number`: Unique request ID

**Example:**

```typescript
const reqId = OdooClient.getNextReqId();
const version = await client.version(reqId);
```

---

## Error Classes

### OdooError

Error thrown when Odoo server returns an error response.

```typescript
class OdooError extends Error {
  code: number;
  data?: any;
}
```

**Properties:**

- `message` (string): Error message from Odoo
- `code` (number): Error code
- `data` (any): Additional error data

**Example:**

```typescript
try {
  await client.create('res.partner', { invalid_field: 'value' });
} catch (error) {
  if (error instanceof OdooError) {
    console.error('Odoo error:', error.message);
    console.error('Error code:', error.code);
    console.error('Error data:', error.data);
  }
}
```

---

### InvalidJsonRpcVersionError

Error thrown when server returns invalid JSON-RPC version.

```typescript
class InvalidJsonRpcVersionError extends Error {
  receivedVersion: string;
}
```

**Properties:**

- `message` (string): Error message
- `receivedVersion` (string): The version received from server

---

### MismatchedRequestIdError

Error thrown when response ID doesn't match request ID.

```typescript
class MismatchedRequestIdError extends Error {
  expectedId: number;
  receivedId: number;
}
```

**Properties:**

- `message` (string): Error message
- `expectedId` (number): Expected request ID
- `receivedId` (number): Received request ID

---

## Type Definitions

### ConfigOptions_

See [Configuration](#configuration) section.

### OdooVersionInfo

```typescript
type OdooVersionInfo = {
  server_version: string;
  server_version_info: [number, number, number, string, number];
  server_serie: string;
  protocol_version: number;
};
```

---

## Related Resources

- [Odoo External API Documentation](https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html)
- [JSON-RPC 2.0 Specification](https://www.jsonrpc.org/specification)
- [Usage Guide](./usage-guide.md)
- [Examples](../examples/)
