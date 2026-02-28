#!/bin/bash

# DOT Certificate Platform - GitHub Deployment Script
# This script helps you push your code to GitHub

echo "🚀 DOT Certificate Platform - GitHub Deployment"
echo "================================================"
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git initialized"
    echo ""
fi

# Check if there are changes to commit
if [ -n "$(git status --porcelain)" ]; then
    echo "📝 Adding files to Git..."
    git add .
    echo "✅ Files added"
    echo ""
    
    echo "💾 Creating commit..."
    git commit -m "Initial commit: DOT Certificate Platform"
    echo "✅ Commit created"
    echo ""
else
    echo "ℹ️  No changes to commit"
    echo ""
fi

# Check if remote exists
if ! git remote | grep -q origin; then
    echo "🔗 Please enter your GitHub repository URL:"
    echo "   Example: https://github.com/username/dot-certificate-platform.git"
    read -p "   URL: " REPO_URL
    
    if [ -z "$REPO_URL" ]; then
        echo "❌ No URL provided. Exiting."
        exit 1
    fi
    
    git remote add origin "$REPO_URL"
    echo "✅ Remote added"
    echo ""
fi

# Rename branch to main if needed
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo "🔄 Renaming branch to main..."
    git branch -M main
    echo "✅ Branch renamed"
    echo ""
fi

# Push to GitHub
echo "⬆️  Pushing to GitHub..."
if git push -u origin main; then
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "🎉 Next Steps:"
    echo "   1. Go to https://vercel.com"
    echo "   2. Click 'Add New Project'"
    echo "   3. Import your GitHub repository"
    echo "   4. Follow the deployment guide in GITHUB_VERCEL_DEPLOY.md"
    echo ""
else
    echo "❌ Push failed. Please check:"
    echo "   - Your GitHub repository URL is correct"
    echo "   - You have access to the repository"
    echo "   - You're logged into GitHub"
    echo ""
    echo "   Try running: git push -u origin main"
fi
