import createError from 'http-errors';
import { v4 as uuid } from 'uuid';
import express from 'express';
import session from 'express-session';
import passport from 'passport';
import path from 'path';
import 'dotenv/config';
import logger from 'morgan';
import { RedisStore } from 'connect-redis';
import { EventEmitter } from 'events';
import indexRouter from './routes/indexRoutes.js';
import ponyRouter from './routes/ponyRoutes.js';
import servicesAndProductsRouter from './routes/servicesRoutes.js';
import galleryRouter from './routes/galleryRoutes.js';
import scheduleEventRouter from './routes/scheduleEventRoutes.js';
import waiverRouter from './routes/waiverRoutes.js'
import calendarRouter from './routes/calendarRoutes.js';
import formsRouter from './routes/formDataRoutes.js';
import autocompleteRouter from './routes/autocompleteRoutes.js';
import authRouter from './routes/authRoutes.js';
import { fileURLToPath } from 'url';

console.log("all routes imported/initialized...");

const __dirname = import.meta.dirname || path.dirname(fileURLToPath(import.meta.url));
//dotenv.config({ path: path.join(__dirname, '.', '.env') });

// Change the global default for all emitters
EventEmitter.defaultMaxListeners = 15;

const app = express();
//const sessionDir = path.join(__dirname, 'sessions');

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.use(express.static(path.join(__dirname, 'images')));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'templates')));
app.use(express.static(path.join(__dirname, 'lib')));
app.use(express.static(path.join(__dirname, 'bin')));

// Add this line BEFORE your session middleware
app.set('trust proxy', 1); 

/*
app.use(session({
  secret: process.cookieSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    // Automatically sets secure to true only in production
    secure: process.env.NODE_ENV === 'production', 
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
}));
*/

app.use(logger('dev'));
app.use(express.urlencoded({ extended: true, limit: '3mb' }));
app.use(express.json({limit: '3mb'}));

//app.use(cookieParser());

export function initSessions(redisClient) {
  const isSecure = process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging';

  app.use(session({
    genid: () => uuid(),
    store: new RedisStore({ client: redisClient }),
    secret: isSecure ? process.env.SESSION_SECRET : 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    cookie: { 
      secure: isSecure, 
      sameSite: isSecure ? 'none' : 'lax',
      httpOnly: true, 
      maxAge: 1000 * 60 * 60 * 24 
    },
  }));

  app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self';");
    next();
  });

  app.use((req, res, next) => {
    // Check if helmet added a nonce to the request, make it available to Pug
    res.locals.cspNonce = res.cryptoNonce || res.locals.nonce; 
    next();
  });

    // app.js / server.js
  app.use(passport.initialize());
  app.use(passport.session());

    // Expose login state globally to all SSR templates
  app.use((req, res, next) => {
      // res.locals makes variables automatically available to your views (EJS, Pug, Handlebars)
      res.locals.isAuthenticated = req.isAuthenticated();
      res.locals.currentUser = req.user || null; 
      console.log(`res locals isAuthenticated is ${res.locals.isAuthenticated}`);
      next();
  });

  app.use('/', indexRouter);
  app.use('/index', indexRouter);
  app.use('/ponies', ponyRouter);
  app.use('/', servicesAndProductsRouter);
  app.use('/events/view', servicesAndProductsRouter);
  app.use('/event-view', servicesAndProductsRouter);
  app.use('/gallery', galleryRouter);
  app.use('/', scheduleEventRouter);
  app.use('/schedule-event', scheduleEventRouter);
  app.use('/schedule-an-event', scheduleEventRouter); //DEVELOPMENT***********************************
  app.use('/scheduled-event', scheduleEventRouter);
  app.use('/', waiverRouter);
  app.use('/waiver', waiverRouter);
  app.use('/index', waiverRouter);
  app.use('/', calendarRouter);
  app.use('/', formsRouter);
  app.use('/api', formsRouter);
  app.use('/api/city-address', formsRouter);
  app.use('/schedule-event', formsRouter);
  app.use('/', autocompleteRouter);
  app.use('/api', autocompleteRouter);
  app.use('/api/autocomplete', autocompleteRouter);
  app.use('/', authRouter);
  app.use('/logout', authRouter);
  app.use('/login', authRouter);
  app.use('/forgot-password-email-send', authRouter);
  app.use('/reset-password', authRouter);
  app.use('/password-reset-form', authRouter);
  app.use('/pswd-reset-usermatch', authRouter);

  app.use((req, res, next) => {
    res.locals.citiesServed = req.session.citiesServed;
    next();
  });

  // catch 404 and forward to error handler
  app.use(function(req, res, next) {
    next(createError(404));
  });

  // error handler
  app.use(function(err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'production' ? {} : err;

    // render the error page
    res.status(err.status || 500);
    res.render('error');
  });

}

export default app;
