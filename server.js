const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-super-secret-key-that-is-long-and-random';
const FRONTEND_URL = 'http://localhost:3000'; // Adjust if your frontend runs elsewhere

// Middleware
app.use(cors());
app.use(express.json());

// DB path
const dbPath = path.join(__dirname, 'db.json');

// Nodemailer transporter setup
const transporter = nodemailer.createTransport({
    host: 'hibo.gleeze.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: 'tracker@hibo.gleeze.com',
        pass: '123Kabhi',
    },
    tls: {
        rejectUnauthorized: false
    }
});


// Helper functions to read/write from db.json
const readDB = () => {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading database:", error);
        return { users: [] };
    }
};

const writeDB = (data) => {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error writing to database:", error);
    }
};

// --- Routes ---

// Register a new user
app.post('/api/register', async (req, res) => {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const db = readDB();
    const existingUser = db.users.find(u => u.email === email);
    if (existingUser) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        email,
        password: hashedPassword,
        isVerified: false,
        verificationToken: verificationToken,
    };
    
    db.users.push(newUser);
    writeDB(db);

    // Send verification email
    const verificationUrl = `${FRONTEND_URL}/verify-email?token=${verificationToken}`;
    const mailOptions = {
        from: '"Agafay Desert Experience" <tracker@hibo.gleeze.com>',
        to: email,
        subject: 'Verify Your Email Address',
        html: `
            <h1>Welcome to Agafay Desert Experience!</h1>
            <p>Thank you for registering. Please click the link below to verify your email address:</p>
            <a href="${verificationUrl}" style="background-color: #BFA181; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a>
            <p>If you did not create an account, please ignore this email.</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(201).json({ success: true, message: 'Registration successful! Please check your email to verify your account.' });
    } catch (error) {
        console.error("Error sending verification email:", error);
        // Still register the user, but inform about email failure. Or rollback registration.
        // For simplicity, we'll proceed but could be handled differently.
        res.status(500).json({ success: false, message: 'User registered, but failed to send verification email.' });
    }
});


// Verify user email
app.post('/api/verify', (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(400).json({ success: false, message: 'Verification token is required.' });
    }

    const db = readDB();
    const userIndex = db.users.findIndex(u => u.verificationToken === token);

    if (userIndex === -1) {
        return res.status(400).json({ success: false, message: 'Invalid or expired verification token.' });
    }

    db.users[userIndex].isVerified = true;
    db.users[userIndex].verificationToken = null; // Invalidate the token
    writeDB(db);

    res.json({ success: true, message: 'Email verified successfully! You can now log in.' });
});


// Login user
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const db = readDB();
    const user = db.users.find(u => u.email === email);

    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!user.isVerified) {
        return res.status(403).json({ success: false, message: 'Please verify your email address before logging in.' });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }
    
    const userPayload = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
    };

    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '1h' });

    res.json({ success: true, token, user: userPayload });
});

// Authentication middleware
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};


// Get current user info (protected route)
app.get('/api/me', verifyToken, (req, res) => {
    res.json({ success: true, user: req.user });
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});