import express from 'express';
import { notFoundRoute, errorHandler } from './middleware/error.js';

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use(notFoundRoute);
app.use(errorHandler);

export default app;
