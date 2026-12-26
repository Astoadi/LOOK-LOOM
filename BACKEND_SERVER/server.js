import express from 'express';
import user_auth_routes from './routes/user_auth_routes.js';
import user_outfits_routes from './routes/user_outfits_routes.js';
import user_category_routes from './routes/user_category_routes.js';
import user_outfit_category_history_route from './routes/user_outfit_category_history_route.js';
import user_outfit_category_history_planner_route from './routes/user_outfit_category_planner_routes.js';
import user_profile_routes from './routes/user_profile_routes.js';
import user_friend_routes from './routes/user_friend_routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();

app.disable('x-powered-by');
app.set('port', Number(process.env.PORT) || 9080);

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(
  cors({
    origin: [
      Number(process.env.IN_PROD) === 0
        ? process.env.LOCAL_ORIGIN
        : process.env.PROD_ORIGIN,
    ].filter(Boolean),
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);

// User routes
app.use('/user', user_profile_routes);
app.use('/user/auth', user_auth_routes);
app.use('/user/outfits', user_outfits_routes);
app.use('/user/category', user_category_routes);
app.use('/user/outfit_category_history', user_outfit_category_history_route);
app.use('/user/outfit_category_history_planner', user_outfit_category_history_planner_route);
app.use('/user/connection', user_friend_routes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  if (err?.name === 'MulterError') {
    return res.status(400).json({ message: err.message || 'Invalid file upload' });
  }
  if (err?.status && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message || 'Bad request' });
  }
  console.error('Unhandled server error:', err);
  return res.status(500).json({ message: 'Internal server error' });
});

const start = () => {
  app.listen(app.get('port'), () => {
    console.log(`Server listening on port ${app.get('port')}`);
  });
};

start();
