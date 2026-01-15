# Changelog

All notable changes to the IBM OpenPages MCP Server will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-15

### Added
- Initial release of IBM OpenPages MCP Server
- Support for IBM OpenPages REST API V2 (version 9.1)
- 18 MCP tools covering core OpenPages operations:
  - GRC Object CRUD operations (get, create, update, delete)
  - Query service with SQL-like syntax
  - Global search functionality
  - Object type metadata retrieval
  - Folder management
  - Workflow operations (get, transition)
  - Configuration access (tags, currencies, profiles)
  - Association management
  - Process monitoring
- Authentication support:
  - Basic authentication (username/password)
  - Bearer token authentication (JWT)
- Comprehensive documentation:
  - README with setup instructions
  - Usage guide with examples
  - Environment configuration template
  - Connection test script
- TypeScript implementation with full type safety
- Error handling and detailed error messages
- Support for pagination in list operations
- Configurable via environment variables

### Security
- Secure credential handling via environment variables
- HTTPS support for API connections
- No hardcoded credentials

## [Unreleased]

### Planned Features
- Additional SCIM endpoints for user/group management
- FastMap import/export operations
- Bulk operations support
- Enhanced error recovery
- Caching for frequently accessed data
- Rate limiting support
- Webhook support for real-time updates
- Extended workflow automation
- Custom field validation
- Report generation tools
- Audit log analysis tools

### Known Limitations
- Requires network access to OpenPages instance
- Some operations require specific OpenPages permissions
- Limited to OpenPages version 9.1 (may work with other versions)
- No offline mode
- No built-in retry mechanism for failed requests

## Version History

### Version Numbering
- **Major version**: Breaking changes to MCP tool interfaces
- **Minor version**: New features, backward compatible
- **Patch version**: Bug fixes, backward compatible

### Support Policy
- Latest version receives active support
- Previous major version receives security updates for 6 months
- Older versions are unsupported

## Migration Guide

### From Future Versions
Migration guides will be provided here when breaking changes are introduced.

## Contributing

See CONTRIBUTING.md for guidelines on how to contribute to this project.

## License

This project is licensed under the MIT License - see the LICENSE file for details.