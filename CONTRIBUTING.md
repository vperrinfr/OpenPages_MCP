# Contributing to IBM OpenPages MCP Server

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## How to Contribute

### Reporting Issues

If you find a bug or have a feature request:

1. **Check existing issues** to avoid duplicates
2. **Create a new issue** with a clear title and description
3. **Include details:**
   - OpenPages version
   - Node.js version
   - Steps to reproduce (for bugs)
   - Expected vs actual behavior
   - Error messages and logs

### Submitting Changes

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
   - Follow the coding style
   - Add tests if applicable
   - Update documentation
4. **Commit your changes**
   ```bash
   git commit -m "Add feature: description"
   ```
5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```
6. **Create a Pull Request**

## Development Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/mcp-openpages-server.git
cd mcp-openpages-server

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Follow existing code style
- Add type annotations
- Use meaningful variable names

### Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for functions
- Update CHANGELOG.md
- Include examples for new features

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body

footer
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Test changes
- `chore`: Build/tooling changes

Examples:
```
feat(api): add support for bulk operations
fix(auth): handle expired bearer tokens
docs(readme): update Watsonx integration guide
```

## Testing

### Manual Testing

```bash
# Test connection
npm test

# Test REST API
npm run rest
curl http://localhost:3000/health
```

### Adding Tests

- Add test cases for new features
- Ensure existing tests pass
- Test with different OpenPages versions

## Pull Request Guidelines

### Before Submitting

- [ ] Code builds without errors
- [ ] Tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] No merge conflicts

### PR Description

Include:
- **What**: Description of changes
- **Why**: Reason for changes
- **How**: Implementation approach
- **Testing**: How you tested the changes
- **Screenshots**: If UI changes

### Review Process

1. Maintainers will review your PR
2. Address feedback and comments
3. Once approved, PR will be merged
4. Your contribution will be credited

## Code of Conduct

### Our Standards

- Be respectful and inclusive
- Welcome newcomers
- Accept constructive criticism
- Focus on what's best for the community

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Personal or political attacks
- Publishing private information

## Feature Requests

We welcome feature requests! Please:

1. Check if it's already requested
2. Describe the use case
3. Explain the expected behavior
4. Consider implementation approach

## Questions?

- Open an issue for questions
- Check existing documentation
- Review closed issues for similar questions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be:
- Listed in CHANGELOG.md
- Credited in release notes
- Acknowledged in the README

Thank you for contributing! 🎉