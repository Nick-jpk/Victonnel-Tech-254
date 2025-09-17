const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// User model
const UserSchema = new mongoose.Schema({
  username: String,
  password: String
});
const User = mongoose.model('User', UserSchema);

// VPN File model
const FileSchema = new mongoose.Schema({
  filename: String,
  originalname: String,
  uploadedBy: String,
  createdAt: { type: Date, default: Date.now }
});
const File = mongoose.model('File', FileSchema);

// Multer setup for file upload
const storage = multer.diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Routes
// Signup
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hash });
  await user.save();
  res.json({ message: 'User created!' });
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ message: 'User not found' });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Wrong password' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, username: user.username });
});

// Upload VPN file
app.post('/upload', upload.single('file'), async (req, res) => {
  const { username } = req.body;
  const file = new File({
    filename: req.file.filename,
    originalname: req.file.originalname,
    uploadedBy: username
  });
  await file.save();
  res.json({ message: 'File uploaded!', file });
});

// Get all files
app.get('/files', async (req, res) => {
  const files = await File.find().sort({ createdAt: -1 });
  res.json(files);
});

// Start server
app.listen(5000, () => console.log('Server running on port 5000'));
