module.exports = {
  apps: [
    {
      name: "screenboard-frontend-staging",
      cwd: "/home/rendy/screenboard/screenboard-v2-web-staging",
      script: "npm",
      args: "run preview:staging",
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
