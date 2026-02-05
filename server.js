require("dotenv").config();
const express = require("express");
const cors = require("cors");

const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API Mini Medium jalan");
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

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
