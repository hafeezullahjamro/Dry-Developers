#!/bin/bash

echo "🚀 Setting up DRY Developers locally..."

# Check Node.js version
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node --version) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/drydevelopers

# Session Secret (change this in production)
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Environment
NODE_ENV=development
EOF
    echo "⚠️  Please update the DATABASE_URL in .env with your PostgreSQL credentials"
fi

# Check if PostgreSQL is available
if command -v psql &> /dev/null; then
    echo "✅ PostgreSQL detected"
    
    # Ask if user wants to create database
    read -p "🗄️  Do you want to create a local database? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Creating database 'drydevelopers'..."
        createdb drydevelopers 2>/dev/null || echo "Database might already exist"
        
        # Update .env with local database
        sed -i.bak 's|DATABASE_URL=.*|DATABASE_URL=postgresql://localhost:5432/drydevelopers|' .env
        
        echo "📊 Pushing database schema..."
        npm run db:push
    fi
else
    echo "⚠️  PostgreSQL not detected. You'll need to:"
    echo "   1. Install PostgreSQL"
    echo "   2. Create a database"
    echo "   3. Update DATABASE_URL in .env"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📋 Demo Credentials:"
echo "   Admin: admin@drydevelopers.com / admin123"
echo "   Developer: alex.smith@drydevelopers.com / dev123"
echo ""
echo "🚀 To start the development server:"
echo "   npm run dev"
echo ""
echo "🌐 The application will be available at:"
echo "   http://localhost:5000"
echo ""
echo "📖 For more information, see README.md"