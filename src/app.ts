import path from 'path';
import express, { Request, Response } from 'express';
import { db } from './db/sqlite';
import { requestLogger } from './middleware/requestLogger';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(requestLogger);

app.use(express.static(path.join(__dirname, '..', 'public')));

const insertGreeting = db.prepare('INSERT INTO greetings (name) VALUES (?)');
const listGreetings = db.prepare(
  'SELECT id, name, created_at FROM greetings ORDER BY id DESC LIMIT 20'
);

app.get('/api/hello', (req: Request, res: Response) => {
  const rawName = typeof req.query.name === 'string' ? req.query.name.trim() : '';
  const name = rawName || 'world';

  insertGreeting.run(name);
  res.json({ message: `Hello, ${name}!` });
});

app.get('/api/greetings', (_req: Request, res: Response) => {
  const rows = listGreetings.all();
  res.json({ greetings: rows });
});


// To test request logger on close
app.get('/api/slow', (req: Request, res: Response) => {
  const timer = setTimeout(() => {
    res.json({ ok: true });
  }, 10_000);

  // Clean up the timer if the client disconnects early.
  res.on('close', () => clearTimeout(timer));
});


app.listen(port, '127.0.0.1', () => {
  console.log(`Server listening on http://127.0.0.1:${port}`);
});