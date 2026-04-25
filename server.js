const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const session = require("express-session");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");

app.use(session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: true
}));

mongoose.connect("mongodb://127.0.0.1:27017/cognifyzDB");

const User = mongoose.model("User", {
    name: String,
    email: String,
    password: String
});

// Home
app.get("/", (req, res) => {
    res.render("register");
});

// Register
app.post("/register", async (req, res) => {
    const hash = await bcrypt.hash(req.body.password, 10);

    await User.create({
        name: req.body.name,
        email: req.body.email,
        password: hash
    });

    res.redirect("/login");
});

// Login page
app.get("/login", (req, res) => {
    res.render("login");
});

// Login
app.post("/login", async (req, res) => {
    const user = await User.findOne({ email: req.body.email });

    if (user && await bcrypt.compare(req.body.password, user.password)) {
        req.session.user = user;
        res.redirect("/dashboard");
    } else {
        res.send("Invalid Login");
    }
});

// Dashboard
app.get("/dashboard", (req, res) => {
    if (req.session.user) {
        res.render("dashboard", { user: req.session.user });
    } else {
        res.redirect("/login");
    }
});

app.listen(3000, () => {
    console.log("Running on http://127.0.0.1:3000");
});