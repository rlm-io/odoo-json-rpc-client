# Contributing to odoo-json-rpc-client

First off, thank you for considering contributing to odoo-json-rpc-client! It's people like you that make this project better.

## Code of Conduct

This project and everyone participating in it is governed by our commitment to providing a welcoming and inspiring community for all. Please be respectful and constructive in your interactions.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, please include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (code snippets, error messages, etc.)
- **Describe the behavior you observed** and what you expected
- **Include your environment details** (Node.js version, Odoo version, OS, etc.)

Example bug report:

```markdown
**Title:** searchRead fails with nested domain filters

**Description:**
When using nested domain filters like `['&', ['field1', '=', 'value'], ['field2', '>', 10]]`,
the searchRead method throws an error.

**Steps to Reproduce:**
1. Create client with valid credentials
2. Call `client.searchRead('res.partner', [['&', ['is_company', '=', true], ['id', '>', 10]]])`
3. Error is thrown

**Expected Behavior:**
Should return filtered records

**Environment:**
- odoo-json-rpc-client: 1.0.0
- Node.js: 20.11.0
- Odoo: 16.0
- OS: Ubuntu 22.04
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **Provide code examples** if applicable

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Install dependencies**: `npm install`
3. **Make your changes**
4. **Add tests** for your changes
5. **Ensure all tests pass**: `npm run test:coverage`
6. **Update documentation** if needed
7. **Commit your changes** with clear commit messages
8. **Push to your fork** and submit a pull request

#### Pull Request Guidelines

- **Follow the existing code style** (use ESLint/Prettier if configured)
- **Write tests** - aim for 100% coverage
- **Update the README** if you change functionality
- **Add JSDoc comments** for new public methods
- **Keep PRs focused** - one feature/fix per PR
- **Write clear commit messages**:
  - Use present tense ("Add feature" not "Added feature")
  - Use imperative mood ("Move cursor to..." not "Moves cursor to...")
  - First line should be 50 characters or less
  - Reference issues and PRs when applicable

Example commit message:

```bash
Add support for batch operations

- Implement createMultiple() method
- Add tests for batch creation
- Update README with batch examples

Fixes #123
```

## Development Setup

```bash
# Clone your fork
git clone https://github.com/rlm-io/odoo-json-rpc-client.git
cd odoo-json-rpc-client

# Install dependencies
npm install

# Run tests in watch mode
npm run dev & npm test -- --watch

# Build the project
npm run build

# Run tests with coverage
npm run test:coverage
```

## Code Style Guidelines

### TypeScript

- Use **TypeScript** for all code
- Enable **strict mode**
- Define **interfaces** for complex data structures
- Use **explicit return types** for public methods
- Avoid `any` when possible - use generics or specific types

### Documentation

- Add **JSDoc comments** for all public methods
- Include **@param**, **@returns**, **@throws** tags
- Provide **@example** code snippets when helpful
- Link to **official Odoo documentation** with `@see` tags

Example:

```typescript
/**
 * Search for records matching the given domain criteria.
 *
 * @param {string} model - The Odoo model name (e.g., "res.partner")
 * @param {any[]} domain - The search domain (array of criteria)
 * @param {Record<string, any>} [kwargs] - Optional keyword arguments (limit, offset, order)
 * @param {number} [reqId] - Optional request ID for tracking
 * @returns {Promise<number[]>} Array of record IDs matching the criteria
 * @throws {OdooError} If the Odoo server returns an error
 * @throws {Error} If not authenticated or request fails
 *
 * @see https://www.odoo.com/documentation/19.0/developer/reference/backend/orm.html#odoo.models.Model.search
 *
 * @example
 * const ids = await client.search('res.partner', [['is_company', '=', true]], { limit: 10 });
 */
public async search(/* ... */): Promise<number[]> {
  // implementation
}
```

### Testing

- Write **unit tests** for all new features
- Aim for **100% code coverage**
- Use **descriptive test names**: `should return array of IDs when search succeeds`
- **Mock external dependencies** (axios)
- Test **error cases** as well as success cases

### Error Handling

- Use **custom error classes** for specific error types
- Include **helpful error messages**
- Preserve **error context** (codes, data)

## Project Structure

```bash
odoo-json-rpc-client/
├── src/
│   ├── client.ts      # Main OdooClient class
│   ├── types.ts       # TypeScript type definitions
│   ├── errors.ts      # Custom error classes
│   └── index.ts       # Public exports
├── tests/
│   └── client.test.ts # Test suite
├── examples/          # Usage examples
├── docs/              # Additional documentation
├── dist/              # Compiled output (generated)
└── coverage/          # Coverage reports (generated)
```

## Questions?

Feel free to open an issue with your question, or reach out to the maintainers.

## Recognition

Contributors will be recognized in the README and release notes. Thank you for your contributions!
