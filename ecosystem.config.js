// PM2 Ecosystem Configuration
// Upload this file to EC2 at /home/ubuntu/ete-app/

module.exports = {
  apps: [
    {
      name: 'ete-backend',
      script: './backend/dist/main.js',
      cwd: '/home/ubuntu/ete-app',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
      env_production: {
        NODE_ENV: 'production',
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '1G',
      watch: false,
    },
  ],
};
