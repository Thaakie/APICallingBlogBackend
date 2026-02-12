require("dotenv").config();
const express = require("express");
const cors = require("cors");
const serverless = require("serverless-http");

const db = require("../db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API Mini Medium jalan");
});

// GET POST BY ID (untuk halaman edit)
app.put("/posts/:id", async (req, res) => {
  const { title, content } = req.body;
  const { id } = req.params;

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, "-");

  await db.query("UPDATE posts SET title=?, content=?, slug=? WHERE id=?", [title, content, slug, id]);

  const [post] = await db.query("SELECT * FROM posts WHERE id=?", [id]);

  res.json(post[0]);
});

// CREATE POST
app.post("/posts", (req, res) => {
  const { title, content } = req.body;

  // bikin slug otomatis dari title
  const slug = title.toLowerCase().replace(/ /g, "-");

  const sql = "INSERT INTO posts (title, slug, content) VALUES (?, ?, ?)";

  db.query(sql, [title, slug, content], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Gagal menambah artikel");
    }

    res.send("Artikel berhasil ditambahkan 🎉");
  });
});

// GET ALL POSTS
app.get("/posts", (req, res) => {
  const sql = "SELECT * FROM posts ORDER BY created_at DESC";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Gagal mengambil artikel");
    }

    res.json(result);
  });
});

// GET SINGLE POST BY SLUG
app.get("/posts/:slug", (req, res) => {
  const { slug } = req.params;

  const sql = "SELECT * FROM posts WHERE slug = ?";

  db.query(sql, [slug], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Gagal mengambil artikel");
    }

    if (result.length === 0) {
      return res.status(404).send("Artikel tidak ditemukan");
    }

    res.json(result[0]);
  });
});

// UPDATE POST
app.put("/posts/:id", (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, "-");

  const sql = `
    UPDATE posts 
    SET title = ?, slug = ?, content = ?
    WHERE id = ?
  `;

  db.query(sql, [title, slug, content, id], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Gagal update artikel");
    }

    // ⬇️ WAJIB return post terbaru
    db.query("SELECT * FROM posts WHERE id = ?", [id], (err, result) => {
      if (err) return res.status(500).send("Error ambil data");

      res.json(result[0]);
    });
  });
});

// DELETE POST
app.delete("/posts/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM posts WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Gagal menghapus artikel");
    }

    res.send("Artikel berhasil dihapus");
  });
});

module.exports = serverless(app);
