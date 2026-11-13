
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'SGEC - Sistema de Gestão de Espaços',
            version: '1.0.0',
            description: 'Documentação da API do Sistema de Gestão de Espaços de Coworking e Laboratórios Multidisciplinares.'
        },

        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor local de desenvolvimento'
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Informe o token JWT obtido no login.'
                }
            }
        }
    },

    apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
