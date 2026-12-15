-- 도서 관리용 테이블을 company 스키마에 만든다.
USE company;

-- 도서 제목, 저자, 출판 정보, 가격, 사진 파일명을 저장한다.
CREATE TABLE IF NOT EXISTS book (
  book_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  author VARCHAR(30) NOT NULL,
  publisher VARCHAR(30) NOT NULL,
  pub_date DATE NOT NULL,
  tot_page INT NOT NULL,
  isbn VARCHAR(15) NOT NULL,
  price INT NOT NULL,
  image VARCHAR(100) NOT NULL
);

-- 리뷰 작성자와 내용, 리뷰 대상 도서 번호를 저장한다.
CREATE TABLE IF NOT EXISTS book_review (
  review_no INT AUTO_INCREMENT PRIMARY KEY,
  writer VARCHAR(30) NOT NULL,
  content VARCHAR(500) NOT NULL,
  book_id INT NOT NULL,
  FOREIGN KEY (book_id) REFERENCES book(book_id) -- 존재하는 도서만 리뷰에 연결한다.
);
