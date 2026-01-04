const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Professional Cookie Configuration
const cookieOptions = {
    httpOnly: true, // Crucial: prevents Cross-Site Scripting (XSS)
    secure: process.env.NODE_ENV === "production", // Only send over HTTPS in production
    sameSite: process.env.NODE_ENV === "production" ? 'strict' : "lax", // Allows cookie to be sent during cross-site navigations (good for local dev)
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/" // Accessible across all routes
};
exports.register = async (req, res) => {
    try {
        console.log(req.body);

        // Remove the auto-assignment of displayName from username
        // Let the frontend handle both fields separately
        const userData = {
            ...req.body,
            username: req.body.username.toLowerCase(), // Simple conversion here
            email: req.body.email.toLowerCase()
        };

        const user = new User(userData);
        await user.save();

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
        // Set Cookie
        res.cookie("token", token, cookieOptions);
        // Return user data, but NOT the token string
        res.status(201).json({
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        console.log(req.body);
        console.log(err);

        // Handle duplicate key errors
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            const message = `${field === 'username' ? 'Username' : 'Email'} already exists`;
            return res.status(400).json({ error: message });
        }

        // Handle validation errors
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(error => error.message);
            return res.status(400).json({ error: messages[0] });
        }

        res.status(400).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // Set Cookie
        res.cookie("token", token, cookieOptions);

        res.json({
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ error: "Server error during login" });
    }
};

// Add this new Logout function
exports.logout = (req, res) => {
    res.clearCookie("token", { ...cookieOptions, maxAge: 0 });
    res.status(200).json({ success: true, message: "Logged out" });
};