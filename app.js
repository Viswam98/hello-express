const path = require('path');
const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.send('Hello from Node + Express on AWS EC2!');
});

app.get('/api/hello', (req, res) => {
  const name = req.query.name || 'world';
  console.log(`Generated greetings for ${name}`)
  res.json({ message: `Hello, ${name}!!!` });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Server listening on http://127.0.0.1:${port}`);
});
