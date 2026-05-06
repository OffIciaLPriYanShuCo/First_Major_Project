require('dotenv').config();

const express = require('express');
const app = express();
const port = 3080;

const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/user.js');

const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');

app.use(express.urlencoded({ extended: true }));

const path = require('path');
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

const methodOverride = require('method-override');
app.use(methodOverride('_method'));

const ejsMate = require('ejs-mate');
app.engine('ejs', ejsMate); // use ejs-locals for all ejs templates - this is for the layout and partials

const mongoose = require('mongoose');

const ExpressError = require('./utils/ExpressError.js');

const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');

async function main() {
    try {
        // ================= DB =================
        mongoose.set("strictQuery", false);
        await mongoose.connect(process.env.ATLASDB_URL);
        console.log(" Connected to MongoDB");

        // ================= SESSION STORE =================
        const store = MongoStore.create({
            mongoUrl: process.env.ATLASDB_URL,
            collectionName: "sessions",
            touchAfter: 24 * 3600,             // no crypto block needed
        });

        store.on("error", (err) => {
            console.log("SESSION STORE ERROR", err);
        });

        app.use(session({
            store,
            secret: process.env.SESSION_SECRET,
            resave: false,
            saveUninitialized: false,
            cookie: {
                maxAge: 1000 * 60 * 60 * 24 * 7,
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production', // FIX: secure cookies in production
            }
        }));

        app.use(flash());

        // ================= PASSPORT =================
        app.use(passport.initialize());
        app.use(passport.session());

        passport.use(new LocalStrategy(User.authenticate()));
        passport.serializeUser(User.serializeUser());
        passport.deserializeUser(User.deserializeUser());

        // ================= FLASH GLOBALS =================
        app.use((req, res, next) => {
            res.locals.success = req.flash("success");
            res.locals.error = req.flash("error");
            res.locals.currUser = req.user;
            next();
        });

        // ================= ROOT ROUTE =================
        app.get('/', (req, res) => {
            res.redirect('/listings');
        });

        // ================= ROUTES =================
        app.use('/listings', listingRouter);
        app.use('/listings/:id/reviews', reviewRouter);
        app.use('/', userRouter);

        // ================= 404 =================
        app.use((req, res, next) => {
            next(new ExpressError(404, "Page Not Found"));
        });

        // ================= ERROR HANDLER =================
        app.use((err, req, res, next) => {
            if (res.headersSent) {
                return next(err);
            }
            const { statusCode = 500, message = "Something went wrong" } = err;
            res.status(statusCode).render("error.ejs", { message });
        });

        // ================= SERVER =================
        app.listen(port, () => {
            console.log(` Server running on port ${port}`);
        });

    } catch (err) {
        console.error(" MongoDB Error:", err);
    }
}

main();