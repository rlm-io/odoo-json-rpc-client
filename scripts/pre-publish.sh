#!/bin/bash

# Pre-publish verification script
# This script runs all checks before publishing to npm

set -e

echo "🧹 Cleaning..."
rm -rf dist/

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔍 Running linter..."
npm run lint

echo ""
echo "✨ Checking formatting..."
npm run format:check

echo ""
echo "🧪 Running tests with coverage..."
npm run test:coverage

echo ""
echo "🏗️  Building..."
npm run build

echo ""
echo "✅ All checks passed!"
echo ""
echo "📋 Build artifacts:"
ls -lh dist/

echo ""
echo "Ready to publish! 🚀"
echo "Run: npm publish"
