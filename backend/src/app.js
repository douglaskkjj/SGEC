const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');

const app = express();

const spaceRoutes = require('./routes/spaceRoutes');
const userRoutes = require('./routes/userRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const authRoutes = require('./routes/authRoutes');

// Configurações
app.use(cors());
app.use(express.json());

// Rota inicial
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'API SGEC funcionando!'
    });
});

// rotas de espaços
app.use('/api/spaces', spaceRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/auth', authRoutes);

// swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

module.exports = app;
