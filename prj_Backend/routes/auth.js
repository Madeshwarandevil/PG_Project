const express = require('express');

const router = express.Router();
const Candidate = require('../models/candidateSchema');

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingCandidate = await Candidate.findOne({ email: normalizedEmail });

    if (existingCandidate) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const candidate = await Candidate.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    return res.status(201).json({
      user: {
        name: candidate.name,
        email: candidate.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Unable to create the account.',
      error: error.message,
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const candidate = await Candidate.findOne({ email: normalizedEmail });

    if (!candidate || candidate.password !== password) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.status(200).json({
      user: {
        name: candidate.name,
        email: candidate.email,
      },
      profile: candidate.profile,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Unable to login right now.',
      error: error.message,
    });
  }
});

module.exports = router;
