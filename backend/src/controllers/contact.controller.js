const Contact = require('../models/Contact');

// @desc    Save contact form submission
// @route   POST /api/contact
// @access  Public
exports.saveContactMessage = async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Please provide name, email, and message' });
        }

        const newContact = new Contact({
            name,
            email,
            message
        });

        await newContact.save();

        res.status(201).json({ message: 'Message sent successfully! We will get back to you soon.' });
    } catch (error) {
        console.error('Contact error:', error);
        res.status(500).json({ message: error.message || 'Internal Server Error' });
    }
};

// @desc    Get all contact messages (for Admin)
// @route   GET /api/contact
// @access  Private/Admin
exports.getAllContactMessages = async (req, res) => {
    try {
        const messages = await Contact.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Internal Server Error' });
    }
};
