-- Event Venue and Registration Management System
-- MySQL schema and sample data (InnoDB)
-- Run in MySQL Workbench: File > Open SQL Script, then click the lightning bolt.
CREATE DATABASE IF NOT EXISTS event_venue_db;
USE event_venue_db;
CREATE TABLE IF NOT EXISTS venue (
  
venue_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  
venue_code  VARCHAR(20)  NOT NULL UNIQUE,
  
venue_name  VARCHAR(100) NOT NULL,
  
address     VARCHAR(200),
  
city        VARCHAR(50)  NOT NULL,
  
capacity    INT          NOT NULL,
  
facilities  VARCHAR(255)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS event (
  
event_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
  
event_code    VARCHAR(20)   NOT NULL UNIQUE,
  
event_name    VARCHAR(150)  NOT NULL,
  
event_type    VARCHAR(50)   NOT NULL,
  
start_date    DATE          NOT NULL,
  
end_date      DATE          NOT NULL,
  
description   VARCHAR(1000),
  
event_status  VARCHAR(20)   NOT NULL,   -- PLANNED, OPEN, ONGOING, COMPLETED, CANCELLED
  
max_capacity  INT           NOT NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS speaker (
  
speaker_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  
speaker_name  VARCHAR(100) NOT NULL,
  
organisation  VARCHAR(100),
  
email         VARCHAR(100) NOT NULL UNIQUE,
  
phone         VARCHAR(15),
  
expertise     VARCHAR(200)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS session (
  
session_id        BIGINT AUTO_INCREMENT PRIMARY KEY,
  
event_id          BIGINT       NOT NULL,
  
venue_id          BIGINT       NOT NULL,
  
speaker_id        BIGINT       NOT NULL,
  
session_title     VARCHAR(150) NOT NULL,
  
start_date_time   DATETIME     NOT NULL,
  
end_date_time     DATETIME     NOT NULL,
  
session_capacity  INT          NOT NULL,
  
CONSTRAINT fk_session_event   FOREIGN KEY (event_id)   REFERENCES event(event_id),
  
CONSTRAINT fk_session_venue   FOREIGN KEY (venue_id)   REFERENCES venue(venue_id),
  
CONSTRAINT fk_session_speaker FOREIGN KEY (speaker_id) REFERENCES speaker(speaker_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS registration (
  
registration_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
  
event_id             BIGINT       NOT NULL,
  
attendee_name        VARCHAR(100) NOT NULL,
  
attendee_email       VARCHAR(100) NOT NULL,
  
phone                VARCHAR(15),
  
registration_date    DATE         NOT NULL,
  
registration_status  VARCHAR(20)  NOT NULL,   -- CONFIRMED, CANCELLED
  
CONSTRAINT fk_registration_event FOREIGN KEY (event_id) REFERENCES event(event_id),
  
CONSTRAINT uk_event_email UNIQUE (event_id, attendee_email)
) ENGINE=InnoDB;
-- ===== Sample data (only for an empty database) =====
INSERT INTO venue (venue_code, venue_name, address, city, capacity, facilities) VALUES
  
('V001', 'Main Hall', 'MG Road', 'Bangalore', 200, 'Projector, AC'),
  
('V002', 'Seminar Room B', 'Whitefield', 'Bangalore', 40, 'Whiteboard, AC');
INSERT INTO event (event_code, event_name, event_type, start_date, end_date, description, event_status, max_capacity) VALUES
  
('E001', 'Tech Conference 2027', 'Conference', '2027-01-15', '2027-01-16', 'Annual tech meetup', 'OPEN', 100),
  
('E002', 'Design Workshop', 'Workshop', '2027-02-03', '2027-02-03', 'Hands-on UI design', 'PLANNED', 30);
INSERT INTO speaker (speaker_name, organisation, email, phone, expertise) VALUES
  
('Anita Sharma', 'Infosys', 'anita@example.com', '9876543210', 'Cloud Computing'),
  
('Vikram Rao', 'Wipro', 'vikram@example.com', '9123400000', 'UX Design');
INSERT INTO session (event_id, venue_id, speaker_id, session_title, start_date_time, end_date_time, session_capacity) VALUES
  
(1, 1, 1, 'Intro to Cloud', '2027-01-15 10:00:00', '2027-01-15 11:00:00', 100),
  
(2, 2, 2, 'Wireframing Basics', '2027-02-03 14:00:00', '2027-02-03 16:00:00', 30);
INSERT INTO registration (event_id, attendee_name, attendee_email, phone, registration_date, registration_status) VALUES
  
(1, 'Rahul Verma', 'rahul@example.com', '9123456780', CURDATE(), 'CANCELLED'),
  
(1, 'Priya Nair', 'priya@example.com', '9988776655', CURDATE(), 'CONFIRMED');

SHOW TABLES;
