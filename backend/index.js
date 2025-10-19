const express = require('express');
// CSRF (Cross-Site Request Forgery) protection middleware
const csrf = require('csurf');
const cors = require('cors'); // Import cors
const authRouter = require('./routes/Auth'); // Import auth routes
require('dotenv').config();
const documentRouter = require('./routes/Document');
const chatRouter = require('./routes/Chat');
// Import database connection
const connectDB = require('./config/database');

// Create Express app
const app = express();
// Enable CSRF protection using cookie-based tokens to prevent forged requests
app.use(csrf({ cookie: true }));

// Connect to MongoDB
connectDB();

// CORS middleware to allow requests from the frontend
app.use(cors());

app.use(express.json());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/document', documentRouter); 
app.use('/api/v1/chat', chatRouter);





// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});