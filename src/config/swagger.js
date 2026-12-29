const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Hargaloka REST API",
      version: "1.0.0",
      description:
        "Dokumentasi API Project Akhir Pengembangan Web Service - Hargaloka",
    },
    servers: [
      {
    url: 'https://0252hargalokapws.vercel.app',
    description: 'Production Server (Vercel)',
  },
  {
    url: 'http://localhost:3001',
    description: 'Local Server',
  },
],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/routes/*.js"],
};

module.exports = swaggerJsdoc(options);