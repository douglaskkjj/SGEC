
const app = require('./app');
const pool = require('./config/database');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        const result = await pool.query(
            'SELECT current_database() AS database'
        );

        console.log(
            `Conectado ao banco: ${result.rows[0].database}`
        );

        app.listen(PORT, () => {
            console.log(`Servidor rodando em http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Erro ao iniciar o servidor:', error.message);
        process.exit(1);
    }
}

startServer();
