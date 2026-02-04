# Experience Transfer Engine (ETE) - Full Stack Application

A complete full-stack application for capturing and transferring expert knowledge using AI-powered NeuroBullets generation.

## 🚀 Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: NestJS + TypeScript
- **Database**: MongoDB
- **Cache/Queue**: Redis (optional)
- **AI**: Ollama (local LLaMA)
- **API Documentation**: Swagger/OpenAPI

## 📋 Features

- **Authentication**: JWT-based auth with role-based access control (ADMIN, MENTOR, PROTEGE)
- **Sessions**: Create and manage knowledge capture sessions
- **Media Upload**: Support for audio, video, and image uploads
- **NeuroBullets**: AI-generated micro-learning units from captured sessions
- **Vault**: Search and browse generated NeuroBullets
- **Capture Studio**: Record audio, capture gestures, and upload media

## 🏗️ Project Structure

```
ete-app/
├── backend/          # NestJS backend API
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # Authentication module
│   │   │   ├── users/         # User management
│   │   │   ├── sessions/     # Session management
│   │   │   ├── neurobullets/ # AI NeuroBullets generation
│   │   │   └── redis/        # Redis integration (optional)
│   │   └── main.ts           # Application entry point
│   └── package.json
├── frontend/         # React frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── lib/              # API client and auth utilities
│   │   └── App.tsx           # Main app component
│   └── package.json
├── docker-compose.yml        # Docker orchestration
├── ecosystem.config.js       # PM2 configuration for production
├── nginx.conf.example        # Nginx reverse proxy configuration
└── deploy.sh                 # Deployment automation script
```

## 🚀 Quick Start with Docker

### Prerequisites
- Docker Desktop installed and running

### Steps

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd ete-app
   ```

2. **Create environment files**:
   
   **Backend** (`backend/.env`):
   ```env
   MONGO_URI=mongodb://localhost:27017/ete
   REDIS_HOST=localhost
   REDIS_PORT=6379
   JWT_SECRET=change_me_in_prod
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama3.2:3b
   UPLOAD_DIR=./uploads
   NODE_ENV=development
   ```

   **Frontend** (`frontend/.env`):
   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```

3. **Start all services**:
   ```bash
   docker compose up --build
   ```

4. **Access the application**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - Swagger API Docs: http://localhost:3000/api
   - MongoDB: localhost:27017
   - Redis: localhost:6379 (optional)
   - Ollama: localhost:11434

5. **Pull the Ollama model** (required for NeuroBullets generation):
   ```bash
   docker exec -it ete-ollama ollama pull llama3.2:3b
   ```

## 💻 Local Development (without Docker)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create `.env` file** (see environment variables section below)

4. **Start MongoDB** (if not using Docker):
   ```bash
   # macOS/Linux
   mongod

   # Or use Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7
   ```

5. **Start Redis** (optional, if not using Docker):
   ```bash
   # macOS
   brew services start redis

   # Linux
   sudo systemctl start redis-server

   # Or use Docker
   docker run -d -p 6379:6379 --name redis redis:7-alpine
   ```

6. **Start Ollama** (if not using Docker):
   ```bash
   # Download from https://ollama.com
   # Then pull model:
   ollama pull llama3.2:3b
   ```

7. **Start the backend**:
   ```bash
   npm run start:dev
   ```

   Backend will run on http://localhost:3000

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create `.env` file**:
   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```

4. **Start the frontend**:
   ```bash
   npm run dev
   ```

   Frontend will run on http://localhost:5173

## 🔧 Environment Variables

### Backend (`.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/ete` |
| `REDIS_HOST` | Redis host (optional) | `localhost` |
| `REDIS_PORT` | Redis port (optional) | `6379` |
| `JWT_SECRET` | Secret for JWT token signing | `change_me_in_prod` |
| `OLLAMA_BASE_URL` | Ollama API base URL | `http://localhost:11434` |
| `OLLAMA_MODEL` | Ollama model to use | `llama3.2:3b` |
| `UPLOAD_DIR` | Directory for file uploads | `./uploads` |
| `NODE_ENV` | Node environment | `development` |

### Frontend (`.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:3000` |

## 🤖 Ollama Models

### Recommended Fast Models

For faster NeuroBullets generation, use one of these models:

1. **llama3.2:3b** (Recommended - Fastest)
   - Size: ~2.0 GB
   - Speed: 5-15 seconds
   - Command: `ollama pull llama3.2:3b`

2. **llama3.1:3b** (Very Fast)
   - Size: ~2.0 GB
   - Speed: 8-20 seconds
   - Command: `ollama pull llama3.1:3b`

3. **gemma2:2b** (Ultra Fast)
   - Size: ~1.4 GB
   - Speed: 3-10 seconds
   - Command: `ollama pull gemma2:2b`

4. **qwen2.5:3b** (Fast & Good Quality)
   - Size: ~2.0 GB
   - Speed: 6-15 seconds
   - Command: `ollama pull qwen2.5:3b`

### Setting Up Ollama as a Service (Linux)

```bash
# Create systemd service
sudo tee /etc/systemd/system/ollama.service > /dev/null <<EOF
[Unit]
Description=Ollama Service
After=network-online.target

[Service]
ExecStart=/usr/local/bin/ollama serve
User=ubuntu
Group=ubuntu
Restart=always
RestartSec=3
Environment="OLLAMA_HOST=0.0.0.0:11434"

[Install]
WantedBy=default.target
EOF

# Enable and start
sudo systemctl daemon-reload
sudo systemctl enable ollama
sudo systemctl start ollama
```

## 👥 Default Roles

The application supports three roles:

- **ADMIN**: Full system access
- **MENTOR**: Can create sessions and generate NeuroBullets
- **PROTEGE**: Can view and search NeuroBullets

## 📡 API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token

### Sessions
- `POST /sessions` - Create a new session
- `GET /sessions` - Get user's sessions
- `GET /sessions/:id` - Get session details
- `POST /sessions/:id/generate` - Generate NeuroBullets from session

### NeuroBullets
- `GET /neurobullets?q=query` - Search NeuroBullets
- `GET /neurobullets/:id` - Get NeuroBullet details

### Media
- `POST /media/presign` - Get presigned URL for S3 upload (if configured)

## 📦 Building for Production

### Backend

```bash
cd backend
npm run build
npm run start
```

### Frontend

```bash
cd frontend
npm run build
```

The production build will be in `frontend/dist/` and can be served by any static file server.

## ☁️ AWS Deployment

### Architecture

- **EC2 Instance**: Backend API, MongoDB, Redis (optional), Ollama
- **S3 Bucket**: Frontend static files
- **Nginx**: Reverse proxy for backend API
- **PM2**: Process manager for Node.js backend

### Quick Deployment Steps

1. **EC2 Setup**:
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js 20.x
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install MongoDB
   wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
   sudo apt update
   sudo apt install -y mongodb-org
   sudo systemctl start mongod
   sudo systemctl enable mongod
   
   # Install Redis (optional)
   sudo apt install -y redis-server
   sudo systemctl start redis-server
   sudo systemctl enable redis-server
   
   # Install Ollama
   curl -fsSL https://ollama.com/install.sh | sh
   ollama pull llama3.2:3b
   
   # Install PM2
   sudo npm install -g pm2
   
   # Install Nginx
   sudo apt install -y nginx
   ```

2. **Upload Files to EC2** (using WinSCP):
   - Upload `backend/dist/` folder
   - Upload `backend/package.json` and `backend/package-lock.json`
   - Upload `ecosystem.config.js`
   - Upload `nginx.conf.example` (copy to `/etc/nginx/sites-available/ete`)

3. **Configure Backend**:
   ```bash
   cd ~/ete-app/backend
   npm install --production
   
   # Create .env.production
   nano .env.production
   # Add: MONGO_URI=mongodb://localhost:27017/ete
   # Add: JWT_SECRET=<strong-random-secret>
   # Add: OLLAMA_BASE_URL=http://localhost:11434
   # Add: OLLAMA_MODEL=llama3.2:3b
   # Add: NODE_ENV=production
   ```

4. **Start Backend with PM2**:
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

5. **Configure Nginx**:
   ```bash
   sudo cp nginx.conf.example /etc/nginx/sites-available/ete
   sudo ln -s /etc/nginx/sites-available/ete /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

6. **Upload Frontend to S3**:
   ```bash
   # Build frontend
   cd frontend
   npm run build
   
   # Upload dist/ folder to S3 bucket
   aws s3 sync dist/ s3://your-bucket-name --delete
   
   # Enable static website hosting in S3 bucket settings
   ```

### Files to Upload

**To EC2:**
- `backend/dist/` (compiled backend)
- `backend/package.json` and `backend/package-lock.json`
- `ecosystem.config.js`
- `nginx.conf.example`

**To S3:**
- `frontend/dist/` (compiled frontend)

## 🧪 Testing

### Backend
```bash
cd backend
npm run test
```

### Frontend
```bash
cd frontend
npm run test
```

## 🔐 Security Notes

- **Always change `JWT_SECRET`** in production to a strong, random string
- Use environment variables for all sensitive configuration
- Enable HTTPS in production (use Let's Encrypt with Certbot)
- Configure CORS appropriately for your domain
- Use secure password hashing (already implemented with bcrypt)
- Keep MongoDB and Redis accessible only from localhost (use security groups)

## 🆘 Troubleshooting

### Ollama Issues

**Model not found:**
```bash
ollama pull llama3.2:3b
```

**Ollama not responding:**
```bash
# Check if Ollama service is running
sudo systemctl status ollama

# Restart Ollama
sudo systemctl restart ollama
```

**Disk space full:**
```bash
# Clean up space
sudo apt clean
sudo apt autoremove -y
sudo journalctl --vacuum-time=3d
```

### MongoDB Connection Issues

- Ensure MongoDB is running: `sudo systemctl status mongod`
- Check connection string in `.env` file
- Verify MongoDB is accessible: `mongosh --eval "db.adminCommand('ping')"`

### Redis Connection Issues

- Redis is **optional** - the app works without it
- If using Redis, ensure it's running: `sudo systemctl status redis-server`
- The backend will log a warning if Redis is unavailable but continue running

### Frontend Can't Connect to Backend

- Check that backend is running on the correct port
- Verify `VITE_API_BASE_URL` in frontend `.env` matches backend URL
- Check CORS configuration in backend (already configured)
- Check browser console for specific error messages

### Port Already in Use

```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [React Documentation](https://react.dev/)
- [Ollama Documentation](https://ollama.ai/docs)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Nginx Documentation](https://nginx.org/en/docs/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

This project is part of the Experience Transfer Engine (ETE) application suite.
