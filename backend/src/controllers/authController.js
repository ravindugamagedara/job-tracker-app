const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

// 1. User Register
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    //validation

    if (!name || name.trim() === "") {

      return res.status(400).json({ error: "Name is required" });

    } else if (!email || email.trim() === "") {

      return res.status(400).json({ error: "Email is required" });

    } else if (!password || password.trim() === "") {

      return res.status(400).json({ error: "Password is required" });

    } else if (password.length < 6) {

      return res.status(400).json({ error: "Password must be at least 6 characters long" });
    }

    // already excisting
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );
    if (existingUser.rows.length > 0) {

      return res.status(409).json({ error: "This Email address is already in use." });

    }

    // Password hash
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // new user add to the DB
    const newUser = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING user_id, name, email, created_at",
      [name, email, passwordHash], // metana array eke values 3i
    );

    res.status(201).json({
      message: "Account created successfully!",
      user: newUser.rows[0],
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ error: "An error occurred while creating the account." });
  }
};

// 2. User Login 
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and Password are required" });
    }

    // find user by email
    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email], // meke eka agayak tiyena nisa $1 kiyala gannw arrays start from 1 here on postgre
    );
    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: "Email is incorrect." });
    }

    const user = userResult.rows[0];

    // password hash verifying
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Password is incorrect." });
    }

    // JWT Token create
    const token = jwt.sign(
      { userId: user.user_id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ error: "An error occurred while logging in." });
  }
};

module.exports = { registerUser, loginUser };
