
CREATE DATABASE IF NOT EXISTS clickfit
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE clickfit;

CREATE TABLE IF NOT EXISTS users (
  userId   INT AUTO_INCREMENT PRIMARY KEY,
  email    VARCHAR(255)  NOT NULL UNIQUE,
  password VARCHAR(255)  NOT NULL,
  type     VARCHAR(50)   NOT NULL DEFAULT 'member',
  active   TINYINT(1)    NOT NULL DEFAULT 1
);

DROP PROCEDURE IF EXISTS addUser;


CREATE PROCEDURE addUser(
  IN  p_email    VARCHAR(255),
  IN  p_password VARCHAR(255),
  IN  p_type     VARCHAR(50),
  IN  p_active   TINYINT(1)
)
BEGIN
  INSERT INTO users (email, password, type, active)
  VALUES (p_email, p_password, p_type, p_active);
END 

CALL addUser('gabriel@clickfit.com', 'S3cur3P@ssw0rd', 'admin', 1);

SELECT * FROM users;
