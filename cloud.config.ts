export default {
  name: "evenfall",
  domains: ["evenfall.apps.dellacloud.link"],
  database: { migrationsDir: "./migrations" },
  web: { port: 3000, healthcheck: "/api/health", dockerfile: "./Dockerfile", resources: { cpu: "0.5", memory: "256M" } },
  secrets: [],
};
