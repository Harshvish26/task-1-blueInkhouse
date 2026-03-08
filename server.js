const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cors = require("cors");
const compression = require('compression'); // 🔥 Extra from your optimized version
const helmet = require('helmet');           // 🔥 Extra from your optimized version

// Import Routes
const authRoutes = require("./routes/authRoutes");
const { protect } = require("./middleware/authMiddleware");

const app = express();

app.set('view cache', true); 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
}));
app.use(cors());
app.use(compression());

mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/navkalpana")
  .then(() => console.log("Database Connected"))
  .catch((err) => console.log("DB Error:", err));

mongoose.set('strictQuery', false);

app.get("/", (req, res) => res.render("home"));
app.get("/login", (req, res) => res.render("login"));
app.get("/register", (req, res) => res.render("register"));
app.get("/forget-password", (req, res) => res.render("forget-password"));
app.get("/error", (req, res) => res.render("error"));
app.get("/dashboard", (req, res) => res.render("dashboard"));
app.get("/about", (req, res) => res.render("about"));
app.get("/books", (req, res) => res.render("books"));
app.get("/publish", (req, res) => res.render("publish"));
app.get("/authors", (req, res) => res.render("authors"));
app.get('/contact', (req, res) => res.render('contact', { user: req.user || null }));
app.get('/features', (req, res) => res.render('features', { user: req.user || null }));




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Optimized Server: http://localhost:${PORT}`));



