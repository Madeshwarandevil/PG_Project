const express = require('express');

const router = express.Router();
const Candidate = require('../models/candidateSchema');

router.get('/:email', async (req, res) => {
  try {
    const email = req.params.email.trim().toLowerCase();
    const candidate = await Candidate.findOne({ email });

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found.' });
    }

    return res.status(200).json({
      profile: candidate.profile,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch profile.',
      error: error.message,
    });
  }
});

router.put('/:email', async (req, res) => {
  try {
    const email = req.params.email.trim().toLowerCase();
    const { interestOfWork, qualification, strongestLanguage, experience } = req.body;

    const candidate = await Candidate.findOne({ email });

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found.' });
    }

    candidate.profile = {
      interestOfWork: interestOfWork || '',
      qualification: qualification || '',
      strongestLanguage: strongestLanguage || '',
      experience: experience || '',
    };

    await candidate.save();

    return res.status(200).json({
      profile: candidate.profile,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Unable to save profile.',
      error: error.message,
    });
  }
});

module.exports = router;
