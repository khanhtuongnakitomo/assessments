-- Fictional hospital data for PostgreSQL exercises.
BEGIN;
CREATE TABLE staff (
    staid text PRIMARY KEY, stafname text NOT NULL, stalname text NOT NULL,
    stastreet text, stacity text, stastate text, stapostcode text, stagender text,
    staphone text, stadob date, stasscale text, stacsalary numeric(10,2),
    stajtype text, stasdate date, statype text
);
CREATE TABLE nurse (
    nurid text PRIMARY KEY REFERENCES staff(staid), nurposition text NOT NULL
);
CREATE TABLE ward (
    wardno integer PRIMARY KEY, wardname text NOT NULL, wardloc text,
    wardext text, wardcap integer
);
CREATE TABLE ward2014 (LIKE ward INCLUDING ALL);
CREATE TABLE nurseward (
    nurid text REFERENCES nurse(nurid), wardno integer REFERENCES ward(wardno),
    startdate date, shift text, enddate date,
    PRIMARY KEY (nurid, wardno, startdate, shift)
);
CREATE TABLE drug (
    drugno text PRIMARY KEY, drugdesc text, drugdosg text, drugmethod text,
    drugname text NOT NULL, drugprice numeric(8,2)
);
CREATE TABLE patient (
    patid text PRIMARY KEY, patfname text NOT NULL, patlname text NOT NULL,
    patgender text, patage integer, patdob date, pataddress text,
    patphone text, patrdate date, patstate text NOT NULL
);
CREATE TABLE patmchart (
    patcid text PRIMARY KEY, patid text NOT NULL REFERENCES patient(patid),
    wardno integer REFERENCES ward(wardno), patadmdate date, patdisdate date,
    patsymp text, patdiag text
);
CREATE TABLE prescribeddrug (
    drugno text REFERENCES drug(drugno), patcid text REFERENCES patmchart(patcid),
    drugamt integer, edate date, sdate date,
    PRIMARY KEY (drugno, patcid, sdate)
);

INSERT INTO staff VALUES
    ('S632','Christopher','Hanton','11 Sample Lane','Melbourne','VIC','3000','M','0491 570 006','1986-01-18','N2',78000,'Full time','2018-01-15','Nurse'),
    ('S837','Mikalya','Vida','23 Sample Lane','Geelong','VIC','3220','F','0491 570 156','1995-04-12','N1',65000,'Part time','2021-06-07','Nurse'),
    ('S673','Natasha','Laboureyas','34 Sample Lane','Sydney','NSW','2000','F','0491 570 157','1982-07-30','N3',95000,'Full time','2015-03-02','Nurse'),
    ('S702','Ari','Sloan','15 Sample Lane','Ballarat','VIC','3350','X',NULL,'1990-02-11','N2',84000,'Full time','2019-06-03','Nurse'),
    ('S710','Ari','Vale','20 Sample Lane','Sydney','NSW','2000','F',NULL,'1978-10-12','D2',120000,'Full time','2014-05-01','Doctor'),
    ('S721','Owen','Shaw','31 Sample Lane','Sydney','NSW','2000','M',NULL,'1998-06-30','A1',62000,'Part time','2022-05-01','Administration'),
    ('S730','Sana','Reed','41 Sample Lane','Melbourne','VIC','3000','F',NULL,'1994-05-01','N2',78000,'Full time','2024-01-01','Nurse');

INSERT INTO nurse VALUES
    ('S632','Registered Nurse'), ('S837','Enrolled Nurse'),
    ('S673','Charge Nurse'), ('S702','Registered Nurse'), ('S730','Registered Nurse');
INSERT INTO ward VALUES
    (1,'Emergency','Ground','3101',24), (2,'General Medicine','Level 1','3102',30),
    (3,'Paediatrics','Level 2','3103',18), (4,'Observation','Ground','3104',12);
INSERT INTO ward2014 VALUES
    (1,'Emergency','Ground','3101',18), (2,'Medical Ward','Level 1','3102',28),
    (8,'Rehabilitation','Level 3','3108',20);
INSERT INTO nurseward VALUES
    ('S632',1,'2024-01-01','Night','2024-01-31'),
    ('S632',1,'2024-02-01','Day','2024-02-29'),
    ('S632',2,'2024-03-01','Night',NULL),
    ('S837',1,'2024-01-01','Day',NULL),
    ('S673',3,'2024-01-01','Night',NULL),
    ('S702',2,'2024-01-01','Day',NULL);

INSERT INTO drug VALUES
    ('D1486032','Exercise sample','Every 4 hrs','Oral use with water','Panadol',6.50),
    ('D02','Exercise sample','Every 6 hrs','Oral use with water','Aspirin',8.00),
    ('D03','Exercise sample','Once daily','Oral use with water','Cetirizine',10.00),
    ('D04','Exercise sample','Once daily','Oral use with water','Loratadine',14.00),
    ('D05','Exercise sample','As required','Topical','Hydrocortisone',14.00),
    ('D06','Exercise sample','Twice daily','Topical','Clotrimazole',20.00),
    ('D07','Exercise sample','Once daily','Injection','Ceftriaxone',32.00),
    ('D08','Exercise sample','Twice daily','Oral use with water','Cetirizine',12.00),
    ('D09','Exercise sample','As required','Oral use with water','Calcium',4.75),
    ('D14','Exercise sample','Every 6 hrs','Oral use with water','Nurofen',9.00),
    ('D15','Exercise sample','As prescribed by doctor','Injection','Morphine',32.00),
    ('D16','Exercise sample','Once daily','Oral use with water','Vitamin C',7.00),
    ('D17','Exercise sample','As prescribed by doctor','Oral use with water','Codeine',24.00);
INSERT INTO patient VALUES
    ('P01','Jane','Adams','X',40,'1983-12-01','10 Sample Street, Sydney NSW','0491 570 158','2024-01-01','NSW'),
    ('P02','Mitchell','Newell','F',35,'1988-11-01','20 Sample Street, Mortdale NSW',NULL,'2024-01-01','NSW'),
    ('P03','Jules','Dean','M',20,'2003-10-01','30 Sample Street, Ultimo NSW','0491 570 159','2024-01-02','NSW'),
    ('P04','Mina','Park','F',14,'2009-09-01','40 Sample Street, Newtown NSW','0491 570 110','2024-01-02','NSW'),
    ('P05','Alex','Field','M',56,'1967-11-01','50 Sample Street, SYDNEY NSW','0491 570 111','2024-02-01','NSW'),
    ('P08','Casey','Lang','X',32,'1991-11-01','80 Sample Street, Melbourne VIC',NULL,'2024-02-02','VIC');
INSERT INTO patmchart VALUES
    ('C01','P01',1,'2024-02-12','2024-02-15','Headache','Migraine'),
    ('C02','P02',2,'2024-03-01','2024-03-03','Rash','Dermatitis'),
    ('C03','P04',3,'2024-04-01',NULL,'Cough','Under observation'),
    ('C04','P01',2,'2024-05-01','2024-05-04','Congestion','Seasonal allergies');
INSERT INTO prescribeddrug VALUES
    ('D1486032','C01',3,'2024-02-14','2024-02-12'),
    ('D02','C01',1,'2024-02-15','2024-02-13'),
    ('D05','C02',1,'2024-03-03','2024-03-01'),
    ('D03','C04',1,'2024-05-03','2024-05-01'),
    ('D1486032','C04',3,'2024-05-02','2024-05-01'),
    ('D14','C02',1,'2024-03-03','2024-03-01'),
    ('D16','C01',1,'2024-02-15','2024-02-12'),
    ('D16','C04',1,'2024-05-04','2024-05-01');
COMMIT;
