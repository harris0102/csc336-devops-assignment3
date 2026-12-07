const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const mongoUri = process.env.MONGO_URI || 'mongodb://db-container:27017/devopsdb';
mongoose.connect(mongoUri).catch((err) => console.error('DB Error:', err));

const Note = mongoose.model('Note', { text: String });

app.get('/', async (req, res) => {
  const notes = await Note.find();
  const listHtml = notes.map((n) => `<li>${n.text}</li>`).join('');
  res.send(`
    <!DOCTYPE html>
    <html>
      <head><title>CSC336 DevOps App</title></head>
      <body>
        <h1>Task Notes</h1>
        <form method="POST" action="/add">
          <input type="text" name="note" required />
          <button type="submit">Add Note</button>
        </form>
        <ul>${listHtml}</ul>
      </body>
    </html>
  `);
});

app.post('/add', async (req, res) => {
  if (req.body.note) {
    await Note.create({ text: req.body.note });
  }
  res.redirect('/');
});

app.listen(3000, () => console.log('Server running on port 3000'));
