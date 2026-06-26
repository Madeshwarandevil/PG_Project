const express = require('express');

const   router = express.Router();

const Todo = require('../models/todoSchema');

router.get("/get", async (req, res) => {
    try {
        const todoLists = await Todo.find();

        res.status(200).json({
            todoLists
        })
    } catch (error) {
        res.status(500).json({
            message: "Error fetching todo lists",
            error: error.message
        })
    }
});

module.exports = router;