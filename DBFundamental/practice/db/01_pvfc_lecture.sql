-- Pine Valley Furniture Company: LECTURE-style names (customerid, productstandardprice ...)
-- Rebuilt from the query results on the week 7-10 slides. Order lines that the slides do not
-- show were generated, so a few slide outputs that list them may differ slightly.
DROP TABLE IF EXISTS orderline_t, order_t, product_t, productline_t, customer_t,
  employskills_t, skill_t, supplies_t, rawmaterial_t, vendor_t, employee_t CASCADE;

CREATE TABLE customer_t (
  customerid          INTEGER      NOT NULL,
  customername        VARCHAR(25)  NOT NULL,
  customeraddress     VARCHAR(30),
  customercity        VARCHAR(20),
  customerstate       CHAR(2),
  customerpostalcode  VARCHAR(10),
  CONSTRAINT customer_pk PRIMARY KEY (customerid)
);

CREATE TABLE productline_t (
  productlineid    INTEGER     NOT NULL,
  productlinename  VARCHAR(50),
  CONSTRAINT productline_pk PRIMARY KEY (productlineid)
);

CREATE TABLE product_t (
  productid             INTEGER       NOT NULL,
  productlineid         INTEGER,
  productdescription    VARCHAR(50),
  productfinish         VARCHAR(20),
  productstandardprice  DECIMAL(6,2),
  productonhand         INTEGER DEFAULT 0,
  CONSTRAINT product_pk PRIMARY KEY (productid),
  CONSTRAINT product_fk1 FOREIGN KEY (productlineid) REFERENCES productline_t (productlineid)
);

CREATE TABLE order_t (
  orderid     INTEGER  NOT NULL,
  orderdate   DATE     DEFAULT CURRENT_DATE,
  customerid  INTEGER,
  CONSTRAINT order_pk PRIMARY KEY (orderid),
  CONSTRAINT order_fk1 FOREIGN KEY (customerid) REFERENCES customer_t (customerid)
);

CREATE TABLE orderline_t (
  orderid          INTEGER  NOT NULL,
  productid        INTEGER  NOT NULL,
  orderedquantity  INTEGER,
  CONSTRAINT orderline_pk PRIMARY KEY (orderid, productid),
  CONSTRAINT orderline_fk1 FOREIGN KEY (orderid) REFERENCES order_t (orderid),
  CONSTRAINT orderline_fk2 FOREIGN KEY (productid) REFERENCES product_t (productid)
);

INSERT INTO customer_t VALUES
  (1, 'Contemporary Casuals', '1355 S Hines Blvd', 'Gainesville', 'FL', '32601-2871'),
  (2, 'Value Furnitures', '15145 S.W. 17th St.', 'Plano', 'TX', '75094-7743'),
  (3, 'Home Furnishings', '1900 Allard Ave.', 'Albany', 'NY', '12209-1125'),
  (4, 'Eastern Furniture', '1925 Beltline Rd.', 'Carteret', 'NJ', '07008-3188'),
  (5, 'Impressions', '5585 Westcott Ct.', 'Sacramento', 'CA', '94206-4056'),
  (6, 'Furniture Gallery', '325 Flatiron Dr.', 'Boulder', 'CO', '80514-4432'),
  (7, 'New Furniture', 'Palace Ave', 'Farmington', 'NM', '87401'),
  (8, 'Dunkins Furniture', '7700 Main St', 'Syracuse', 'NY', '31590'),
  (9, 'A Carpet', '434 Abe Dr', 'Rome', 'NY', '13440'),
  (12, 'Flanigan Furniture', '1001 Paddington Pl', 'Ft Walton Beach', 'FL', '32548'),
  (13, 'Ikards', '1011 S. Main St', 'Las Cruces', 'NM', '88001'),
  (14, 'Wild Bills', 'Four Park Ave', 'Oak Brook', 'Il', '60522'),
  (15, 'Janet''s Collection', 'Janet Lane', 'Virginia Beach', 'VA', '10012'),
  (16, 'ABC Furniture Co.', '152 Geramino Drive', 'Rome', 'NY', '13440');

INSERT INTO productline_t VALUES
  (1, 'Cherry Tree'), (2, 'Scandinavia'), (3, 'Country Look'), (4, 'Clocks'), (5, 'Accessories');

INSERT INTO product_t VALUES
  (1, 1, 'Cherry End Table', 'Cherry', 175, 0),
  (2, 1, 'Birch Coffee Tables', 'Birch', 200, 0),
  (3, 1, 'Oak Computer Desk', 'Oak', 750, 0),
  (4, 1, 'Entertainment Center', 'Cherry', 1650, 0),
  (5, 2, 'Writer''s Desk', 'Oak', 325, 0),
  (6, 1, '8-Drawer Dresser', 'Birch', 750, 0),
  (7, 3, '48 Bookcase', 'Walnut', 150, 0),
  (8, 3, '48 Bookcase', 'Oak', 175, 0),
  (9, 3, '96 Bookcase', 'Walnut', 225, 0),
  (10, 3, '96 Bookcase', 'Oak', 200, 0),
  (11, 1, '4-Drawer Dresser', 'Oak', 500, 0),
  (12, 1, '8-Drawer Dresser', 'Oak', 800, 0),
  (13, 1, 'Nightstand', 'Cherry', 150, 0),
  (14, 2, 'Writer''s Desk', 'Birch', 300, 0),
  (17, 3, 'High Back Leather Chair', 'Leather', 362, 0),
  (18, 4, '6'' Grandfather Clock', 'Oak', 890, 0),
  (19, 4, '7'' Grandfather Clock', 'Oak', 1100, 0),
  (20, 2, 'Amoire', 'Walnut', 1200, 0),
  (21, 1, 'Pine End Table', 'Pine', 256, 0),
  (24, 5, NULL, NULL, 0, 0),
  (25, 2, NULL, NULL, 0, 0);

INSERT INTO order_t VALUES
  (1, '2009-09-08', 4),
  (2, '2009-07-12', 3),
  (3, '2009-07-14', 1),
  (4, '2009-07-19', 6),
  (5, '2009-07-28', 4),
  (6, '2009-08-27', 4),
  (7, '2009-07-31', 1),
  (8, '2009-09-16', 4),
  (9, '2009-08-09', 6),
  (19, '2010-03-05', 4),
  (20, '2010-03-06', 4),
  (21, '2010-03-06', 4),
  (22, '2010-03-06', 4),
  (23, '2010-03-06', 4),
  (24, '2010-06-12', 1),
  (25, '2010-03-10', 4),
  (26, '2010-03-10', 4),
  (27, '2010-06-24', 4),
  (28, '2010-03-10', 4),
  (29, '2010-06-30', 4),
  (30, '2010-07-04', 4),
  (31, '2010-07-09', 15),
  (32, '2010-07-11', 15),
  (34, '2010-07-20', 15),
  (35, '2010-07-25', 7),
  (36, '2010-07-27', 13),
  (37, '2010-08-03', 1),
  (38, '2010-08-05', 9),
  (39, '2010-03-11', 4),
  (40, '2010-03-07', 4),
  (41, '2010-03-09', 4),
  (42, '2010-03-14', 1),
  (43, '2010-03-20', 13),
  (44, '2010-03-22', 1),
  (45, '2010-03-28', 13),
  (46, '2010-03-29', 14),
  (47, '2010-04-03', 3),
  (48, '2010-04-08', 15),
  (49, '2010-03-11', 4),
  (50, '2010-04-16', 4),
  (51, '2010-04-20', 7),
  (52, '2010-04-25', 14),
  (53, '2010-04-28', 9),
  (54, '2010-05-02', 15),
  (55, '2010-05-04', 15),
  (56, '2010-05-09', 3),
  (57, '2010-05-13', 6),
  (58, '2010-05-16', 8),
  (59, '2010-05-22', 6),
  (60, '2010-05-25', 4),
  (61, '2010-05-28', 6),
  (62, '2010-06-02', 3),
  (63, '2010-03-11', 4),
  (64, '2010-06-09', 3),
  (65, '2010-03-11', 4),
  (66, '2010-06-20', 4),
  (67, '2010-06-23', 7),
  (68, '2010-06-28', 15),
  (69, '2010-03-11', 4),
  (70, '2010-07-04', 4),
  (71, '2010-09-08', 4),
  (73, '2010-07-15', 12),
  (75, '2010-07-24', 1),
  (76, '2010-09-15', 4);

INSERT INTO orderline_t VALUES
  (1, 2, 2),
  (1, 6, 2),
  (1, 10, 1),
  (2, 3, 5),
  (2, 8, 2),
  (3, 6, 1),
  (3, 7, 4),
  (4, 3, 1),
  (4, 4, 0),
  (4, 5, 3),
  (4, 6, 3),
  (5, 1, 3),
  (5, 6, 1),
  (7, 9, 5),
  (9, 2, 1),
  (9, 13, 1),
  (9, 20, 7),
  (24, 2, 3),
  (24, 20, 4),
  (25, 2, 1),
  (26, 1, 2),
  (28, 1, 1),
  (31, 7, 7),
  (31, 13, 8),
  (32, 5, 2),
  (32, 13, 1),
  (34, 20, 20),
  (37, 2, 6),
  (37, 21, 2),
  (39, 2, 4),
  (42, 1, 5),
  (42, 6, 5),
  (42, 7, 6),
  (43, 7, 7),
  (47, 7, 4),
  (47, 17, 1),
  (48, 1, 6),
  (49, 1, 2),
  (51, 3, 1),
  (53, 21, 8),
  (54, 3, 2),
  (54, 17, 1),
  (55, 4, 2),
  (56, 2, 6),
  (56, 9, 6),
  (56, 21, 8),
  (57, 1, 8),
  (57, 6, 3),
  (57, 21, 2),
  (58, 3, 1),
  (58, 21, 2),
  (59, 20, 2),
  (61, 20, 3),
  (63, 3, 1),
  (64, 1, 8),
  (64, 4, 5),
  (64, 7, 5),
  (65, 4, 1),
  (67, 4, 3),
  (67, 21, 2),
  (68, 6, 7),
  (68, 7, 4),
  (68, 20, 3),
  (69, 7, 3),
  (71, 3, 2),
  (73, 4, 8),
  (73, 20, 4),
  (73, 21, 3);


-- Employees, skills (self-join and subquery examples, weeks 8-9)
CREATE TABLE employee_t (
  employeeid         VARCHAR(10) NOT NULL,
  employeename       VARCHAR(25),
  employeeaddress    VARCHAR(30),
  employeecity       VARCHAR(20),
  employeestate      CHAR(2),
  employeezipcode    VARCHAR(10),
  employeedatehired  DATE,
  employeebirthdate  DATE,
  managerid          VARCHAR(10),
  CONSTRAINT employee_pk PRIMARY KEY (employeeid),
  CONSTRAINT employee_fk1 FOREIGN KEY (managerid) REFERENCES employee_t (employeeid)
);
INSERT INTO employee_t VALUES
  ('123-44-345', 'Phil Morton',    '2134 Hilltop Rd',   'Knoxville',   'TN', '37919', '1995-06-01', '1960-02-11', NULL),
  ('454-56-768', 'Robert Lewis',   '17834 Deerfield Ln','Nashville',   'TN', '37211', '1999-01-01', '1964-07-21', '123-44-345'),
  ('332-57-789', 'Jim Jason',      '2134 Hilltop Rd',   'Knoxville',   'TN', '37919', '2001-03-12', '1970-11-03', '454-56-768'),
  ('555-95-555', 'Laura Ellenburg','5338 Shellbark Dr', 'Knoxville',   'TN', '37922', '2003-08-25', '1975-04-30', '454-56-768'),
  ('221-77-001', 'Mary Smith',     '77 River Rd',       'Nashville',   'TN', '37211', '2002-02-14', '1972-09-09', '123-44-345'),
  ('678-44-546', 'Leslie Smith',   '30 Hampton Ct',     'Nashville',   'TN', '37207', '2005-10-03', '1980-01-17', '221-77-001'),
  ('890-12-345', 'Tom Nguyen',     '12 Lake View',      'Knoxville',   'TN', '37920', '2008-05-19', '1985-06-28', '221-77-001');

CREATE TABLE skill_t (
  skillid           VARCHAR(12) NOT NULL,
  skilldescription  VARCHAR(30),
  CONSTRAINT skill_pk PRIMARY KEY (skillid)
);
INSERT INTO skill_t VALUES
  ('BS12', '12in Band Saw'), ('QC1', 'Quality Control'), ('RT1', 'Router'),
  ('SO1', 'Sander-Orbital'), ('SB1', 'Sander-Belt'), ('TS10', '10in Table Saw'),
  ('TS12', '12in Table Saw'), ('UC1', 'Upholstery Cutter'), ('US1', 'Upholstery Sewer');

CREATE TABLE employskills_t (
  employeeid  VARCHAR(10) NOT NULL,
  skillid     VARCHAR(12) NOT NULL,
  CONSTRAINT employskills_pk PRIMARY KEY (employeeid, skillid),
  CONSTRAINT employskills_fk1 FOREIGN KEY (employeeid) REFERENCES employee_t (employeeid),
  CONSTRAINT employskills_fk2 FOREIGN KEY (skillid) REFERENCES skill_t (skillid)
);
INSERT INTO employskills_t VALUES
  ('332-57-789', 'BS12'), ('332-57-789', 'RT1'), ('555-95-555', 'BS12'), ('555-95-555', 'SO1'),
  ('678-44-546', 'BS12'), ('678-44-546', 'TS10'), ('890-12-345', 'RT1'), ('890-12-345', 'QC1'),
  ('454-56-768', 'QC1'), ('221-77-001', 'UC1');

-- Vendors and raw materials (week 9 example 4)
CREATE TABLE vendor_t (
  vendorid       INTEGER NOT NULL,
  vendorname     VARCHAR(25),
  vendoraddress  VARCHAR(30),
  vendorcity     VARCHAR(20),
  vendorstate    CHAR(2),
  CONSTRAINT vendor_pk PRIMARY KEY (vendorid)
);
INSERT INTO vendor_t VALUES
  (1, 'Pebbles Hardware', '120 Quarry Rd', 'Atlanta', 'GA'),
  (2, 'Timber Supply Co', '4 Mill St', 'Portland', 'OR'),
  (3, 'Fabric World', '88 Weave Ave', 'Charlotte', 'NC');

CREATE TABLE rawmaterial_t (
  materialid            VARCHAR(12) NOT NULL,
  materialname          VARCHAR(30),
  materialstandardcost  DECIMAL(6,2),
  unitofmeasure         VARCHAR(10),
  CONSTRAINT rawmaterial_pk PRIMARY KEY (materialid)
);
INSERT INTO rawmaterial_t VALUES
  ('M1', 'Hinge', 2.50, 'each'), ('M2', 'Drawer Slide', 6.00, 'pair'), ('M3', 'Wood Screw', 0.10, 'each'),
  ('M4', 'Oak Plank', 35.00, 'board'), ('M5', 'Cherry Plank', 42.00, 'board'), ('M6', 'Leather Hide', 120.00, 'sqm'),
  ('M7', 'Brass Handle', 4.75, 'each');

CREATE TABLE supplies_t (
  vendorid         INTEGER NOT NULL,
  materialid       VARCHAR(12) NOT NULL,
  supplyunitprice  DECIMAL(6,2),
  CONSTRAINT supplies_pk PRIMARY KEY (vendorid, materialid),
  CONSTRAINT supplies_fk1 FOREIGN KEY (vendorid) REFERENCES vendor_t (vendorid),
  CONSTRAINT supplies_fk2 FOREIGN KEY (materialid) REFERENCES rawmaterial_t (materialid)
);
INSERT INTO supplies_t VALUES
  (1, 'M1', 2.40), (1, 'M2', 5.80), (1, 'M3', 0.09), (1, 'M7', 4.50),
  (2, 'M4', 33.00), (2, 'M5', 40.00), (2, 'M3', 0.11), (3, 'M6', 115.00);
