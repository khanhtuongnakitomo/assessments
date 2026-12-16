-- Apply after hospital.sql to load the second fictional dataset.
BEGIN;
INSERT INTO staff VALUES
    ('S738','Elena','Keene','50 Sample Lane','Bendigo','VIC','3550','F',NULL,'1991-06-11','N2',89000,'Full time','2020-01-01','Nurse'),
    ('S739','Theo','Page','60 Sample Lane','Sydney','NSW','2000','M',NULL,'1992-06-12','A1',61000,'Part time','2022-01-01','Administration');
UPDATE staff SET stacsalary = 81000 WHERE staid = 'S632';
INSERT INTO nurse VALUES ('S738','Clinical Nurse');
INSERT INTO ward VALUES (5,'Cardiology','Level 3','3105',16), (6,'Day Surgery','Level 4','3106',10);
UPDATE ward SET wardcap = 26 WHERE wardno = 1;
INSERT INTO ward2014 VALUES
    (5,'Cardiac Ward','Level 3','3105',12), (9,'Respiratory Annex','Level 5','3109',15);
INSERT INTO nurseward VALUES
    ('S632',5,'2025-01-01','Day',NULL),
    ('S738',5,'2025-01-01','Night',NULL),
    ('S730',4,'2025-01-01','Night',NULL);
UPDATE drug SET drugprice = 6.25 WHERE drugno = 'D02';
INSERT INTO drug VALUES
    ('D10','Exercise sample','Once daily','Oral use with water','Fexofenadine',3.50),
    ('D11','Exercise sample','Every 6 hrs','Inhalation','Salbutamol',15.00),
    ('D12','Exercise sample','Twice daily','Inhalation','Budesonide',18.00),
    ('D13','Exercise sample','As required','Eye drops','Hypromellose',20.00),
    ('D18','Exercise sample','As prescribed by doctor','Injection','Vancomycin',32.00);
INSERT INTO patient VALUES
    ('P06','Inez','Cole','F',30,'1994-09-08','60 Sample Street, Mortdale NSW','0491 570 112','2025-01-02','NSW'),
    ('P07','Rowan','Lee','X',45,'1979-02-11','70 Sample Street, Parramatta NSW',NULL,'2025-01-02','NSW');
INSERT INTO patmchart VALUES
    ('C05','P06',5,'2025-01-02',NULL,'Fatigue','Under observation');
INSERT INTO prescribeddrug VALUES
    ('D03','C05',1,'2025-01-06','2025-01-02'),
    ('D11','C05',1,'2025-01-04','2025-01-03'),
    ('D1486032','C05',3,'2025-01-04','2025-01-03'),
    ('D16','C05',1,'2025-01-05','2025-01-03'),
    ('D14','C04',1,'2024-05-04','2024-05-03');
COMMIT;

INSERT INTO patmchart VALUES
  ('C06','P07',1,'2024-07-11','2024-07-14','Rash','Observation');
INSERT INTO prescribeddrug VALUES
  ('D06','C06',1,'2024-07-12','2024-07-11'),
  ('D06','C06',2,'2024-07-14','2024-07-13');
