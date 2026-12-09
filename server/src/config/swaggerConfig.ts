import { SwaggerUiOptions } from "swagger-ui-express";

export const swaggerCustomOptions: SwaggerUiOptions = {
  customSiteTitle: "Employee Management API",

  customJs: "/swagger/swagger-custom.js",

  swaggerOptions: {
    persistAuthorization: true,
    validatorUrl: null,
  },
};