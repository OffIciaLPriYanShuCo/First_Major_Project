const User = require("../models/user.js");

module.exports.renderSignUp = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signUp = async (req, res, next) => {
       try {
            let { username, email, password } = req.body;
            let user = new User({ email, username });
            let registeredUser = await User.register(user, password);
            console.log(registeredUser);
            req.login(registeredUser, (err) => {
                if(err) {
                    return next(err);
                }
                req.flash('success', 'Welcome to WanderLust!');
                return res.redirect('/listings');
            });
        } catch (err) {
            req.flash('error', err.message);
            return res.render("users/signup.ejs", { error: err.message });
        }

};

module.exports.renderlogIn = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.logIn = async(req, res) => {
        req.flash('success', 'Welcome Back!');
        const redirectUrl = res.locals.redirectUrl || '/listings';
        return res.redirect(redirectUrl);
};

module.exports.logOut = (req, res) => {
    req.logout(err => {
        if(err) {
           return next(err);
        }
    });
    req.flash('success', 'you are logged out!');
    res.redirect('/listings');
};