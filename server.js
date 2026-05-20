import express from 'express';

const app = express();
const PORT = 5000;

// Middleware to let Express read JSON data coming from Postman
app.use(express.json());

// A simple local array acting as our temporary database
let b2bLeads = [
  {
    id: 1,
    name: "Agnes Kimaro",
    email: "agnes@tzindustrial.co.tz",
    company: "Tanzania Industrial Solutions",
    submittedAt: "2026-05-20T11:00:00.000Z"
  }
];

// Domains we want to block to keep our sales database strictly B2B
const FREE_EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];

// --- ENDPOINT 1: Fetch all valid leads ---
app.get('/api/leads', (req, res) => {
  res.status(200).json({
    success: true,
    totalLeads: b2bLeads.length,
    data: b2bLeads
  });
});

// --- ENDPOINT 2: Submit and validate a new lead ---
app.post('/api/leads', (req, res) => {
  const { name, email, company } = req.body;

  // Rule 1: Check if any fields are empty
  if (!name || !email || !company) {
    return res.status(400).json({
      success: false,
      message: "Missing Data: Please ensure name, email, and company are provided."
    });
  }

  // Extract the domain part of the email (e.g., "gmail.com" from "user@gmail.com")
  const emailDomain = email.split('@')[1]?.toLowerCase();

  // Rule 2: Check if the domain is a personal/free email provider
  if (FREE_EMAIL_DOMAINS.includes(emailDomain)) {
    return res.status(422).json({
      success: false,
      message: "Validation Failed: Personal email addresses are not accepted. Please use your corporate or business email."
    });
  }

  // If it passes all rules, create a new lead object
  const newLead = {
    id: b2bLeads.length + 1,
    name,
    email,
    company,
    submittedAt: new Date().toISOString()
  };

  // Save to our array
  b2bLeads.push(newLead);

  // Respond with success!
  res.status(201).json({
    success: true,
    message: "Lead successfully validated and stored.",
    data: newLead
  });
});

// Boot up the server
app.listen(PORT, () => {
  console.log(`🚀 API Server is running smoothly on http://localhost:${PORT}`);
});