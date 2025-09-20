#!/bin/bash

echo "🚀 Deploying Kids Dress Store..."

# Build the application
echo "📦 Building application..."
npm run build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    
    # Create data directory if it doesn't exist
    mkdir -p data
    
    # Initialize inventory if it doesn't exist
    if [ ! -f "data/inventory.json" ]; then
        echo "📊 Initializing inventory..."
        echo '{"products":[],"categories":["Party Dresses","Casual Dresses","Formal Dresses","Summer Dresses"],"lastUpdated":"'$(date -u +"%Y-%m-%dT%H:%M:%S.%3NZ")'"}' > data/inventory.json
    fi
    
    echo "🎉 Deployment ready!"
    echo ""
    echo "📋 Next steps:"
    echo "1. Add your dress photos to /public/products/"
    echo "2. Run: npm start"
    echo "3. Go to http://localhost:3000/admin"
    echo "4. Click 'Scan New Images'"
    echo "5. Set prices and stock levels"
    echo ""
    echo "🌐 For production deployment:"
    echo "- Vercel: vercel --prod"
    echo "- Netlify: netlify deploy --prod"
    echo "- Manual: Upload 'out' folder to your hosting"
    
else
    echo "❌ Build failed! Please check the errors above."
    exit 1
fi