import path from 'path';
import express, { Request, Response } from 'express';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/hello', (req: Request, res: Response) => {
  const name = typeof req.query.name === 'string' && req.query.name.trim()
    ? req.query.name.trim()
    : 'world';
  console.log(`Generated greetings for ${name}`)
  res.json({ message: `Hello, ${name}!` });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Server listening on http://127.0.0.1:${port}`);
});