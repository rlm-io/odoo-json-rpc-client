# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-16

### Added

- Initial release of odoo-json-rpc-client
- Full TypeScript support with strict typing
- Authentication methods (authenticate, getUid, isAuthenticated)
- Server information methods (version)
- Generic executeKw method for any Odoo model method
- CRUD operations (search, searchCount, read, searchRead, create, write, unlink)
- Model introspection (fieldsGet)
- Custom error classes (OdooError, InvalidJsonRpcVersionError, MismatchedRequestIdError)
- Configuration options (debug mode, custom timeout, HTTP/HTTPS agent support)
  - **Note:** HTTP/HTTPS agent support is only compatible with Node.js environments. It is not supported in React Native or Expo.
- Comprehensive test suite with 100% coverage
- Complete API documentation
- Usage examples
- MIT License

[1.0.0]: https://github.com//odoo-json-rpc-client/releases/tag/v1.0.0
