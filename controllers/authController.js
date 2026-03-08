const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const { name, email, collegeName, mobile, password, confirmPassword } = req.body;

        // 1. Password Match Check
        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match!" });
        }

        // 2. Strong Password Validation (English Messages)
        /**
         * Regex Breakdown:
         * ^(?=.*[a-z]) : At least one lowercase letter
         * ^(?=.*[A-Z]) : At least one uppercase letter
         * ^(?=.*\d)    : At least one number
         * ^(?=.*[@$!%*?&]) : At least one special character
         * .{8,}        : Minimum 8 characters long
         */
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

        if (!passwordRegex.test(password)) {
            return res.status(400).json({ 
                message: "Password is too weak! It must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character (e.g., @$!%*?&)." 
            });
        }

        // 3. User Existence Check
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "Email already registered" });

        // 4. Password Hashing
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            name, email, collegeName, mobile, password: hashedPassword
        });

        await newUser.save();
        res.status(201).json({ message: "Success", redirect: "/login" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials", redirect: "/error" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '1h' });

        res.json({ 
            message: "Success", 
            token, 
            user: { 
                name: user.name, 
                rank: user.rank || '--',
                resumeScore: user.resumeScore || 0,
                masteryScore: user.masteryScore || 0
            }, 
            redirect: "/dashboard" 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Forget Password Logic

exports.forgetPassword = async (req, res) => {
    try {
        const { email, phone, newPassword } = req.body;

        // 1. Database search using 'mobile' field
        const user = await User.findOne({ 
            email: email.trim().toLowerCase(), 
            mobile: phone.trim() 
        });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        // 2. Strong Password Validation
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({ 
                success: false, 
                message: "Password must have 8+ chars, 1 Uppercase, 1 Number, and 1 Special Character." 
            });
        }

        // 3. Manual Hashing (Login fix ke liye)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // 4. Update Hashed Password in DB
        user.password = hashedPassword; 
        await user.save();

        res.status(200).json({ success: true, message: "Password updated successfully!" });
    } catch (err) {
        console.error("Reset Error:", err);
        res.status(500).json({ success: false, message: "Server error during password reset." });
    }
};

