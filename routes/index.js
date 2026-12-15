var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

// 데이터베이스 날짜를 화면의 YYYY-MM-DD 형식으로 바꾼다.
function formatDate(date) {
  if (!date) {
    return '';
  }

  var d = new Date(date);
  var year = d.getFullYear();
  var month = d.getMonth() + 1;
  var day = d.getDate();

  if (month < 10) {
    month = '0' + month;
  }
  if (day < 10) {
    day = '0' + day;
  }

  return year + '-' + month + '-' + day;
}

// 도서 목록 페이지에 전체 도서를 번호순으로 전달한다.
router.get('/', function(req, res) {
  var client = req.app.get('db');
  client.query('SELECT * FROM book ORDER BY book_id ASC', function(err, results) {
    if (err) {
      console.log('도서 목록 조회 쿼리 오류');
      console.log(err);
      res.sendStatus(500);
    } else {
      res.render('book_list', {
        data: results,
        titleText: '',
        authorText: '',
        publisherText: '',
        formatDate: formatDate
      });
    }
  });
});

// 입력된 도서명, 저자, 출판사 조건에 맞는 도서를 검색한다.
router.post('/', function(req, res) {
  var client = req.app.get('db');
  var titleText = req.body.title;
  var authorText = req.body.author;
  var publisherText = req.body.publisher;

  client.query(
    'SELECT * FROM book WHERE title LIKE ? AND author LIKE ? AND publisher LIKE ? ORDER BY book_id ASC',
    ['%' + titleText + '%', '%' + authorText + '%', '%' + publisherText + '%'],
    function(err, results) {
      if (err) {
        console.log('도서 검색 쿼리 오류');
        console.log(err);
        res.sendStatus(500);
      } else {
        res.render('book_list', {
          data: results,
          titleText: titleText,
          authorText: authorText,
          publisherText: publisherText,
          formatDate: formatDate
        });
      }
    }
  );
});

// 도서 정보를 입력하는 화면을 보여준다.
router.get('/insert', function(req, res) {
  res.render('book_insert');
});

// 업로드한 사진을 저장하고 도서 정보를 데이터베이스에 추가한다.
router.post('/insert', function(req, res) {
  var client = req.app.get('db');
  var body = req.body;
  var imageFile = req.files.image;
  var imageName = '';

  if (imageFile && imageFile.size > 0) {
    imageName = imageFile.name;
    var imagePath = path.join(__dirname, '..', 'public', 'images', imageName);

    fs.rename(imageFile.path, imagePath, function(err) {
      if (err) {
        console.log('도서 사진 저장 오류');
        console.log(err);
        res.sendStatus(500);
        return;
      }

      insertBook();
    });
  } else {
    insertBook();
  }

  function insertBook() {
    client.query(
      'INSERT INTO book (title, author, publisher, pub_date, tot_page, isbn, price, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [body.title, body.author, body.publisher, body.pub_date, body.tot_page,
        body.isbn, body.price, imageName],
      function(err) {
        if (err) {
          console.log('도서 추가 쿼리 오류');
          console.log(err);
          res.sendStatus(500);
        } else {
          res.redirect('/');
        }
      }
    );
  }
});

// 선택한 도서 정보를 불러와 수정 화면에 보여준다.
router.get('/edit/:id', function(req, res) {
  var client = req.app.get('db');
  client.query('SELECT * FROM book WHERE book_id = ?', [req.params.id],
    function(err, results) {
      if (err) {
        console.log('도서 수정 조회 쿼리 오류');
        console.log(err);
        res.sendStatus(500);
      } else if (results.length == 0) {
        res.redirect('/');
      } else {
        results[0].pub_date = formatDate(results[0].pub_date);
        res.render('book_edit', { data: results[0] });
      }
    }
  );
});

// 기존 사진을 유지하거나 새 사진으로 바꾸고 도서 정보를 수정한다.
router.post('/edit/:id', function(req, res) {
  var client = req.app.get('db');
  var body = req.body;
  var imageFile = req.files.image;

  client.query('SELECT image FROM book WHERE book_id = ?', [req.params.id],
    function(err, results) {
      if (err) {
        console.log('도서 사진 조회 쿼리 오류');
        console.log(err);
        res.sendStatus(500);
      } else if (results.length == 0) {
        res.redirect('/');
      } else {
        var imageName = results[0].image;

        if (imageFile && imageFile.size > 0) {
          imageName = imageFile.name;
          var imagePath = path.join(__dirname, '..', 'public', 'images', imageName);

          fs.rename(imageFile.path, imagePath, function(err) {
            if (err) {
              console.log('도서 사진 수정 저장 오류');
              console.log(err);
              res.sendStatus(500);
              return;
            }

            updateBook(imageName);
          });
        } else {
          updateBook(imageName);
        }
      }
    }
  );

  function updateBook(imageName) {
    client.query(
      'UPDATE book SET title=?, author=?, publisher=?, pub_date=?, tot_page=?, isbn=?, price=?, image=? WHERE book_id=?',
      [body.title, body.author, body.publisher, body.pub_date, body.tot_page,
        body.isbn, body.price, imageName, req.params.id],
      function(err) {
        if (err) {
          console.log('도서 수정 쿼리 오류');
          console.log(err);
          res.sendStatus(500);
        } else {
          res.redirect('/');
        }
      }
    );
  }
});

// 외래키 오류를 피하기 위해 리뷰를 먼저 삭제한 뒤 도서를 삭제한다.
router.get('/delete/:id', function(req, res) {
  var client = req.app.get('db');
  client.query('DELETE FROM book_review WHERE book_id = ?', [req.params.id],
    function(err) {
      if (err) {
        console.log('도서 리뷰 삭제 쿼리 오류');
        console.log(err);
        res.sendStatus(500);
      } else {
        client.query('DELETE FROM book WHERE book_id = ?', [req.params.id],
          function(err) {
            if (err) {
              console.log('도서 삭제 쿼리 오류');
              console.log(err);
              res.sendStatus(500);
            } else {
              res.redirect('/');
            }
          }
        );
      }
    }
  );
});

// 도서 정보와 해당 도서의 리뷰 목록을 화면에 전달한다.
router.get('/review/:id', function(req, res) {
  var client = req.app.get('db');
  client.query('SELECT * FROM book WHERE book_id = ?', [req.params.id],
    function(err, bookResults) {
      if (err) {
        console.log('리뷰 도서 조회 쿼리 오류');
        console.log(err);
        res.sendStatus(500);
      } else if (bookResults.length == 0) {
        res.redirect('/');
      } else {
        client.query(
          'SELECT * FROM book_review WHERE book_id = ? ORDER BY review_no ASC',
          [req.params.id],
          function(err, reviewResults) {
            if (err) {
              console.log('도서 리뷰 목록 조회 쿼리 오류');
              console.log(err);
              res.sendStatus(500);
            } else {
              res.render('book_review', {
                book: bookResults[0],
                reviews: reviewResults,
                formatDate: formatDate
              });
            }
          }
        );
      }
    }
  );
});

// 작성한 리뷰를 선택한 도서에 연결해 데이터베이스에 추가한다.
router.post('/review/:id', function(req, res) {
  var client = req.app.get('db');
  var body = req.body;
  client.query(
    'INSERT INTO book_review (writer, content, book_id) VALUES (?, ?, ?)',
    [body.writer, body.content, req.params.id],
    function(err) {
      if (err) {
        console.log('도서 리뷰 추가 쿼리 오류');
        console.log(err);
        res.sendStatus(500);
      } else {
        res.redirect('/review/' + req.params.id);
      }
    }
  );
});

module.exports = router;
