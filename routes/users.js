var express = require('express');
var router = express.Router();

// Express 기본 예제용 사용자 주소이며 도서 기능에서는 사용하지 않는다.
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

module.exports = router;
