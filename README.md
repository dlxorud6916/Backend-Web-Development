# 도서 리뷰 관리 프로젝트

Express와 EJS, MySQL을 사용해 도서 정보와 리뷰를 관리하는 과제 프로젝트입니다.

## 실행 준비

1. Node.js와 MySQL을 설치하고 MySQL 서버를 실행합니다.
2. MySQL Workbench에서 `company` 스키마를 만들거나, MySQL 명령창에서 아래 SQL을 실행합니다.

   ```sql
   CREATE DATABASE company;
   ```

3. 이 프로젝트 폴더에서 `setup.sql`의 내용을 MySQL Workbench에서 실행합니다. `book`과 `book_review` 테이블이 만들어집니다.
4. 프로젝트 폴더에서 환경 설정 파일을 복사합니다.

   ```powershell
   Copy-Item .env.example .env
   ```

5. `.env` 파일을 열어 `DB_PASSWD`에 본인의 MySQL 비밀번호를 입력합니다. 이 파일은 비밀번호가 포함되므로 GitHub에 올리지 않습니다.
6. 프로젝트 폴더에서 패키지를 설치하고 서버를 실행합니다.

   ```powershell
   npm.cmd install
   npm.cmd start
   ```

7. 브라우저에서 http://localhost:52273 을 엽니다. 서버를 종료할 때는 실행 중인 PowerShell 창에서 `Ctrl+C`를 누릅니다.

도서 사진은 웹 화면에서 업로드하며 `public/images`에 저장됩니다. 사진 파일은 저장소에 포함하지 않으므로 필요한 사진을 각자 업로드하세요.

## 주요 기능

- 도서 목록과 제목·저자·출판사 검색
- 도서 추가, 수정, 삭제
- 도서별 리뷰 조회와 추가
