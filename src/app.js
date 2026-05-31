const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express')
const swaggerJSDoc = require('swagger-jsdoc');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const {errorHandler} = require('./middleware/errors');
const AppError = require('./utils/appError');

const swaggerSpec = swaggerJSDoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Team Task Tracker API',
            version: '1.0.0',
            description: 'Task Tracker API with jwt auth, RBAC, Redis caching, and Dockerized stack',
        },
        servers: [{url: 'http://localhost:3000'}],
        components: {
            securitySchemas: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    apis: [],
    //apis: ['./src/routes/*.js'],
});


const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (res, req) => {
    res.json({status: 'ok'});
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/projects', projectRoutes);
app.use('/tasks', taskRoutes);

app.use((req, res, next) => {
    next(new AppError(404, 'NOT_FOUND', 'route not found'));
});

app.use(errorHandler);

module.exports = app;