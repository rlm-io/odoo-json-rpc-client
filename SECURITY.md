# Security Policy

## Supported Versions

We release patches for security vulnerabilities for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in odoo-json-rpc-client, please report it by emailing the maintainer directly rather than opening a public issue.

**Please do NOT report security vulnerabilities through public GitHub issues.**

When reporting a vulnerability, please include:

- Description of the vulnerability
- Steps to reproduce the issue
- Potential impact
- Suggested fix (if you have one)

We will respond to security reports within 48 hours and will keep you informed of the progress.

## Security Best Practices

When using this library:

1. **Never commit credentials** - Use environment variables for sensitive information
2. **Use HTTPS** - Always connect to Odoo instances over HTTPS in production
3. **Keep dependencies updated** - Regularly update axios and other dependencies
4. **Validate input** - Sanitize user input before passing to Odoo methods
5. **Handle errors properly** - Don't expose sensitive error details to end users
6. **Use custom agents carefully** - When disabling certificate validation, ensure you understand the risks

## Example: Secure Configuration

```typescript
import { OdooClient } from 'odoo-json-rpc-client';
import * as dotenv from 'dotenv';

// Load credentials from environment variables
dotenv.config();

const client = new OdooClient({
  url: process.env.ODOO_URL!,
  db: process.env.ODOO_DB!,
  login: process.env.ODOO_LOGIN!,
  password: process.env.ODOO_PASSWORD!,
  options: {
    timeoutMs: 5000,
    // Only disable certificate validation in development
    agent: process.env.NODE_ENV === 'development' 
      ? new (require('https').Agent)({ rejectUnauthorized: false })
      : undefined,
  }
});
```

## Dependency Security

This package has minimal dependencies:

- **axios** (peer dependency) - Ensure you keep axios updated to the latest version to receive security patches

Run `npm audit` regularly to check for vulnerabilities in your dependencies.
