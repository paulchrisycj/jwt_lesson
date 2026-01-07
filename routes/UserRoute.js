const express = require("express");
const User = require("../models/User");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")

router.post("/register", async (req, res) => {
    try {
        const hashed = await bcrypt.hash(req.body.password, 10);
        const user = new User({ username: req.body.username, password: hashed, role: req.body.role });
        await user.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.get("/getAllUserDetails", async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (err) {
        res.status(400).json(err);
    }
});

router.post("/login", async (req, res) => {
    try {
        const user = await User.findOne({ username: req.body.username });
        const isMatch = await bcrypt.compare(req.body.password, user.password)
        if(!isMatch)
            return res.status(401).send("Invalid Credentials")
        else {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "20s" })
            res.json({ token })
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
