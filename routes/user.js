const express = require('express');
const router = express.Router();
const User = require('../models/user.js');
const passport = require('passport');
const wrapAsync = require('../utils/WrapAsyc.js');
const { route } = require('./listing.js');
const { saveRedirectUrl } = require('../middleware.js');

const userController = require('../controllers/user.js');
const user = require('../models/user.js');

router.get('/signup', userController.renderSignUp
);

router.post('/signup', wrapAsync(userController.signUp));

router.get('/login', userController.renderlogIn);

router.post('/login', 
    saveRedirectUrl, 
    passport.authenticate('local', { 
    failureFlash: true, 
    failureRedirect: '/login' 
    }), userController.logIn
    );

router.get('/logout', userController.logOut);

module.exports = router;