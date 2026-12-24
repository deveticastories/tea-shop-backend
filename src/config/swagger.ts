
import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Tea Shop Backend API",
            version: "1.0.0",
            description: "Tea Shop Backend API Documentation",
        },
        servers: [
            {
                url:
                    process.env.NODE_ENV === "production"
                        ? "https://tea-shop-backend-3xzv.onrender.com"
                        : `http://localhost:${process.env.PORT || 3008}`,
                description:
                    process.env.NODE_ENV === "production"
                        ? "Production Server"
                        : "Development Server",
            },
        ],
        components: {
            securitySchemes: {
                apiKeyAuth: {
                    type: "apiKey",
                    in: "header",
                    name: "x-api-key",
                    description: "Enter your API key",
                },
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Enter your JWT token",
                },
            },
        },
        security: [
            {
                apiKeyAuth: [],
            },
        ],
    },
    apis: ["./src/routes/**/*.ts", "./src/**/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);

