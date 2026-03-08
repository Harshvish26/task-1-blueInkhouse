const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// API Endpoints
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forget-password', authController.forgetPassword);
router.get("/publish", (req,res)=>{
res.render("publish");
});
router.get("/authors", (req,res)=>{
res.render("authors");
});

module.exports = router;

