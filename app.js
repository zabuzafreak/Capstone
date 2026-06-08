require('./app_api/models/db');
const cors = require('cors');
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var eventsRouter = require('./app_server/routes/events');
var newsRouter = require('./app_server/routes/news');
var leaderboardRouter = require('./app_server/routes/leaderboard');
var apiRouter = require('./app_api/routes/index');

var handlebars = require('hbs');



var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'app_server', 'views'));

handlebars.registerPartials(__dirname + '/app_server/views/partials');
handlebars.registerHelper('formatDate', (dateValue) => {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
});

app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(cors());
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/events', eventsRouter);
app.use('/news', newsRouter);
app.use('/leaderboard', leaderboardRouter);
app.get('/travel', (req, res) => res.redirect('/events'));
app.get('/login', (req, res) => res.redirect('http://localhost:4200/login'));
app.get('/register', (req, res) => res.redirect('http://localhost:4200/login'));
app.get('/profile', (req, res) => res.redirect('http://localhost:4200/profile'));
app.get('/logout', (req, res) => res.redirect('/'));
app.get('/auth/callback', (req, res) => {
  res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Signing In - DCGO Wednesdays</title>
</head>
<body>
  <script>
    (function () {
      var params = new URLSearchParams(window.location.hash.substring(1));
      var token = params.get('token');

      if (token) {
        localStorage.setItem('tcg-event-token', token);
      }

      window.location.replace('/');
    })();
  </script>
</body>
</html>`);
});
app.get('/index.html', (req, res) => res.redirect('/'));
app.get('/travel.html', (req, res) => res.redirect('/events'));
app.get('/news.html', (req, res) => res.redirect('/news'));
app.get(['/about.html', '/contact.html', '/rooms.html', '/meals.html'], (req, res) => res.redirect('/'));
app.use('/api', apiRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
