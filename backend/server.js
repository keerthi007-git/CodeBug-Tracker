const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const Database = require("better-sqlite3");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const db = new Database("codebugs.db");

db.prepare(`
  CREATE TABLE IF NOT EXISTS bugs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    error TEXT NOT NULL,
    solution TEXT NOT NULL,
    technology TEXT NOT NULL,
    date TEXT NOT NULL
  )
`).run();

console.log("✅ Database connected");

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/bugs", (req, res) => {
  const { title, error, solution, technology, date } = req.body;

  if (!title || !error || !solution || !technology || !date) {
    return res.status(400).json({
      error: "All fields are required"
    });
  }

  const result = db.prepare(`
    INSERT INTO bugs (title, error, solution, technology, date)
    VALUES (?, ?, ?, ?, ?)
  `).run(title, error, solution, technology, date);

  const bug = db.prepare(`
    SELECT * FROM bugs WHERE id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(bug);
});

// READ all bugs
app.get("/bugs", (req, res) => {
  const bugs = db.prepare(`
    SELECT * FROM bugs
    ORDER BY id DESC
  `).all();

  res.json(bugs);
});
// UPDATE a bug
app.put("/bugs/:id", (req, res) => {
  const { id } = req.params;
  const { title, error, solution, technology, date } = req.body;

  if (!title || !error || !solution || !technology || !date) {
    return res.status(400).json({
      error: "All fields are required"
    });
  }

  const result = db.prepare(`
    UPDATE bugs
    SET title = ?, error = ?, solution = ?, technology = ?, date = ?
    WHERE id = ?
  `).run(title, error, solution, technology, date, id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "Bug not found"
    });
  }

  const updatedBug = db.prepare(`
    SELECT * FROM bugs WHERE id = ?
  `).get(id);

  res.json(updatedBug);
});
// DELETE a bug
app.delete("/bugs/:id", (req, res) => {
  const { id } = req.params;

  const result = db.prepare(`
    DELETE FROM bugs
    WHERE id = ?
  `).run(id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "Bug not found"
    });
  }

  res.json({
    message: "Bug deleted successfully"
  });
});

app.listen(PORT, () => {
  console.log(`🚀 CodeBug Tracker API running on http://localhost:${PORT}`);
});