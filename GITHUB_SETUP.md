# GitHub Setup Guide

This guide will help you push this IBM OpenPages MCP Server to your GitHub account.

## Prerequisites

- Git installed on your system
- GitHub account
- GitHub CLI (optional, but recommended)

## Step-by-Step Instructions

### Option 1: Using GitHub CLI (Recommended)

```bash
# 1. Navigate to the project directory
cd /Users/vperrin/Documents/work/MCP_OpenPages

# 2. Initialize git repository (if not already done)
git init

# 3. Add all files
git add .

# 4. Create initial commit
git commit -m "Initial commit: IBM OpenPages MCP Server with Watsonx and Langflow support"

# 5. Create GitHub repository and push (GitHub CLI will prompt for details)
gh repo create mcp-openpages-server --public --source=. --push

# Or for private repository:
# gh repo create mcp-openpages-server --private --source=. --push
```

### Option 2: Using GitHub Web Interface

#### Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `mcp-openpages-server`
3. Description: `MCP Server for IBM OpenPages REST API with support for Claude, Watsonx Orchestrate, and Langflow`
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

#### Step 2: Push Your Code

```bash
# 1. Navigate to the project directory
cd /Users/vperrin/Documents/work/MCP_OpenPages

# 2. Initialize git repository
git init

# 3. Add all files
git add .

# 4. Create initial commit
git commit -m "Initial commit: IBM OpenPages MCP Server with Watsonx and Langflow support"

# 5. Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/mcp-openpages-server.git

# 6. Push to GitHub
git branch -M main
git push -u origin main
```

### Option 3: Using SSH (If you have SSH keys configured)

```bash
# Same steps as Option 2, but use SSH URL:
git remote add origin git@github.com:YOUR_USERNAME/mcp-openpages-server.git
git branch -M main
git push -u origin main
```

## Verify .gitignore

Before pushing, ensure sensitive files are ignored:

```bash
# Check what will be committed
git status

# Verify .env is NOT listed (it should be ignored)
# Verify node_modules/ is NOT listed (it should be ignored)
# Verify dist/ is NOT listed (it should be ignored)
```

## Repository Settings (After Push)

### 1. Add Topics/Tags

Go to your repository on GitHub and add topics:
- `mcp`
- `openpages`
- `ibm`
- `grc`
- `watsonx`
- `langflow`
- `model-context-protocol`
- `rest-api`
- `typescript`

### 2. Update Repository Description

```
MCP Server for IBM OpenPages REST API V2 - Integrate with Claude Desktop, Watsonx Orchestrate, and Langflow
```

### 3. Enable GitHub Pages (Optional)

If you want to host documentation:
1. Go to Settings → Pages
2. Source: Deploy from a branch
3. Branch: main, folder: / (root)
4. Save

### 4. Add Repository Secrets (For CI/CD)

If you plan to add automated testing:
1. Go to Settings → Secrets and variables → Actions
2. Add secrets for testing (don't use production credentials!)

## Create a Great README Badge Section

Add these badges to the top of your README.md:

```markdown
# IBM OpenPages MCP Server

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-0.5-purple)](https://modelcontextprotocol.io)

[Rest of your README content...]
```

## Post-Push Checklist

- [ ] Repository is created on GitHub
- [ ] All files are pushed
- [ ] .env file is NOT in the repository
- [ ] README.md displays correctly
- [ ] Topics/tags are added
- [ ] License is visible
- [ ] Repository description is set
- [ ] Links in README work correctly

## Sharing Your Repository

### Share URL
```
https://github.com/YOUR_USERNAME/mcp-openpages-server
```

### Clone Command for Others
```bash
git clone https://github.com/YOUR_USERNAME/mcp-openpages-server.git
```

### Installation Instructions for Users
```bash
git clone https://github.com/YOUR_USERNAME/mcp-openpages-server.git
cd mcp-openpages-server
npm install
npm run build
```

## Updating Your Repository

After making changes:

```bash
# 1. Check status
git status

# 2. Add changes
git add .

# 3. Commit with descriptive message
git commit -m "feat: add new feature description"

# 4. Push to GitHub
git push
```

## Creating Releases

When you're ready to create a release:

```bash
# 1. Tag your version
git tag -a v1.0.0 -m "Release version 1.0.0"

# 2. Push tags
git push --tags
```

Then on GitHub:
1. Go to Releases
2. Click "Draft a new release"
3. Choose your tag (v1.0.0)
4. Add release notes from CHANGELOG.md
5. Publish release

## Troubleshooting

### Authentication Issues

If you get authentication errors:

```bash
# Use GitHub CLI to login
gh auth login

# Or configure Git credentials
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Large Files

If you have large files (>100MB):

```bash
# Use Git LFS
git lfs install
git lfs track "*.json"
git add .gitattributes
```

### Accidentally Committed Secrets

If you accidentally committed sensitive data:

```bash
# Remove from history (use with caution!)
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# Force push
git push origin --force --all
```

Then immediately:
1. Rotate any exposed credentials
2. Update .gitignore
3. Commit the fix

## Next Steps

1. **Star your own repository** to bookmark it
2. **Watch the repository** for notifications
3. **Share with the community** on social media
4. **Add to MCP registry** (if available)
5. **Write a blog post** about your integration
6. **Create video tutorial** (optional)

## Support

If you encounter issues:
- Check GitHub's documentation: https://docs.github.com
- GitHub CLI docs: https://cli.github.com/manual/
- Git documentation: https://git-scm.com/doc

## Example Repository Structure

Your repository should look like this on GitHub:

```
mcp-openpages-server/
├── .gitignore
├── .env.example
├── CHANGELOG.md
├── CONTRIBUTING.md
├── INTEGRATION_GUIDE.md
├── LICENSE
├── QUICKSTART.md
├── README.md
├── USAGE_GUIDE.md
├── WATSONX_LANGFLOW_QUICKSTART.md
├── package.json
├── tsconfig.json
├── rest-wrapper.js
├── test-connection.js
├── IBM OpenPages REST API V2-9.1.json
└── src/
    └── index.ts
```

Good luck with your GitHub repository! 🚀