 module.exports = {
  apps: [
    {
      name: 'uty-api',
      script: 'dist/main.js',
      instances: 1,
      exec_mode: 'fork',
      node_args: '--max-old-space-size=512',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};

