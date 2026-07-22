module.exports = {
  apps: [
    {
      name: "screenboard-frontend-staging",
      cwd: "/home/rendy/staging-screenboard/screenboard-v2-web",
      script: "node_modules/.bin/vite",
      args: "preview --port 8091 --host 0.0.0.0",
      env: {
        NODE_ENV: "staging",
        PORT: 8091,
      },
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
    },
  ],
};
