#!/bin/bash
# Deployment Script for ETE Application on EC2
# Upload this to EC2 at /home/ubuntu/ete-app/
# Make executable: chmod +x deploy.sh

set -e

echo "=========================================="
echo "   ETE Application Deployment Script"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Navigate to project directory
cd /home/ubuntu/ete-app/backend

echo -e "${YELLOW}Step 1: Installing dependencies...${NC}"
npm install --production

echo -e "${YELLOW}Step 2: Building application...${NC}"
npm run build

echo -e "${YELLOW}Step 3: Creating uploads directory...${NC}"
mkdir -p uploads
chmod 755 uploads

echo -e "${YELLOW}Step 4: Checking environment file...${NC}"
if [ ! -f .env.production ]; then
    echo -e "${RED}ERROR: .env.production not found!${NC}"
    echo "Please create .env.production file with production environment variables."
    exit 1
fi

echo -e "${YELLOW}Step 5: Restarting application with PM2...${NC}"
pm2 restart ete-backend || pm2 start ecosystem.config.js

echo -e "${YELLOW}Step 6: Saving PM2 configuration...${NC}"
pm2 save

echo -e "${GREEN}=========================================="
echo "   Deployment Complete!"
echo "==========================================${NC}"
echo ""
echo "Application status:"
pm2 status
echo ""
echo "View logs with: pm2 logs ete-backend"
echo ""
