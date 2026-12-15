var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var dotenv = require('dotenv');
var mysql = require('mysql');
var multipart = require('connect-multiparty');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();
dotenv.config();

// 업로드한 도서 사진을 public/images 폴더에 임시 저장한다.
app.use(multipart({ uploadDir: path.join(__dirname, 'public', 'images') }));

// .env의 접속 정보를 사용해 MySQL 연결 객체를 만든다.
var client = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USERID,
  password: process.env.DB_PASSWD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

// 라우터에서 사용하도록 app 객체에 연결 객체를 저장한다.
app.set('db', client);

// EJS 화면 파일 위치와 템플릿 엔진을 설정한다.
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// 요청 기록, 폼 데이터 처리, 정적 파일 제공 미들웨어를 등록한다.
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

// 등록되지 않은 주소를 404 오류 처리기로 전달한다.
app.use(function(req, res, next) {
  next(createError(404));
});

// 발생한 오류 내용을 오류 화면에 전달한다.
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
