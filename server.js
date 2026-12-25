const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const { body, validationResult } = require('express-validator');
const morgan = require('morgan');
const compression = require('compression');
const crypto = require('crypto');

dotenv.config();

const app = express();

const PORT = process.env.PORT || 4000;

// MySQL Connection configuration
const db = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "researchconnect"
});

// Create users table if not exists
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('researcher','collaborator','investor') NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`, (err) => { if (err) console.error('Table init error:', err); });

// Create contact messages table if not exists
db.query(`
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`, (err) => { if (err) console.error('Table init error:', err); });

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(compression());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 }
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'registration.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Starts a fresh session, so an old session id can't be reused
function signIn(req, res, user) {
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ ok: false, message: 'Session error' });
    req.session.user = user;
    res.json({ ok: true, user });
  });
}

// Auth APIs
app.post('/api/register',
  body('type').isIn(['researcher','collaborator','investor']).withMessage('Invalid type'),
  body('email').trim().isEmail(),
  body('firstname').isString().trim().isLength({min:1}),
  body('lastname').isString().trim().isLength({min:1}),
  body('username').isString().trim().isLength({min:3}),
  body('password').isString().isStrongPassword({ minLength: 8, minLowercase:1, minUppercase:1, minNumbers:1, minSymbols:1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }
    const { type, email, firstname, lastname, username, password } = req.body;
    const password_hash = await bcrypt.hash(password, 10);

    db.query('SELECT id FROM users WHERE email = ? OR username = ?', [email, username], (err, rows) => {
      if (err) return res.status(500).json({ ok: false, message: 'DB error' });
      if (rows.length) return res.status(409).json({ ok: false, message: 'Email or username already in use' });

      db.query('INSERT INTO users (type,email,firstname,lastname,username,password_hash) VALUES (?,?,?,?,?,?)',
        [type, email, firstname, lastname, username, password_hash],
        (err, result) => {
          if (err) return res.status(500).json({ ok: false, message: 'DB insert error' });
          signIn(req, res, { id: result.insertId, username, email, type, firstname, lastname });
        });
    });
  }
);

app.post('/api/login',
  body('identifier').isString().trim().isLength({min:3}), // can be email or username
  body('password').isString().isLength({min:1}),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }
    const { identifier, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1', [identifier, identifier], async (err, rows) => {
      if (err) return res.status(500).json({ ok: false, message: 'DB error' });
      if (!rows.length) return res.status(401).json({ ok: false, message: 'Invalid credentials' });

      const user = rows[0];
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) return res.status(401).json({ ok: false, message: 'Invalid credentials' });

      signIn(req, res, { id: user.id, username: user.username, email: user.email, type: user.type, firstname: user.firstname, lastname: user.lastname });
    });
  }
);

app.post('/api/contact',
  body('email').trim().isEmail().isLength({max:255}),
  body('message').isString().trim().isLength({min:1, max:5000}),
  (req, res) => {
    if (!validationResult(req).isEmpty()) {
      return res.status(400).json({ message: 'Please enter a valid email and a message.' });
    }
    db.query('INSERT INTO contact_messages (email, message) VALUES (?, ?)', [req.body.email, req.body.message], (err) => {
      if (err) return res.status(500).json({ message: 'Your message could not be saved.' });
      res.json({ message: 'Message sent successfully!' });
    });
  }
);

app.get('/api/me', (req, res) => {
  res.json({ ok: true, user: req.session.user || null });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
