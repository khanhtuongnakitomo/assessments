-- Pine Valley Furniture Company: CLASS-ACTIVITY-style names (customer_id, standard_price ...)
-- Based on the textbook's small PVFC sample (Modern Database Management, ch. 6), with a few rows
-- added so that every week 8-10 class activity has something to find
-- (Cherry + White Oak orders, products never ordered, customers with no orders, product lines).
DROP VIEW  IF EXISTS order_line_t;
DROP TABLE IF EXISTS orderline_t, order_t, product_t, productline_t, customer_t,
  employee_t, department_t CASCADE;

CREATE TABLE customer_t (
  customer_id           INTEGER      NOT NULL,
  customer_name         VARCHAR(25)  NOT NULL,
  customer_address      VARCHAR(30),
  customer_city         VARCHAR(20),
  customer_state        CHAR(2),
  customer_postal_code  VARCHAR(10),
  CONSTRAINT customer_pk PRIMARY KEY (customer_id)
);

CREATE TABLE productline_t (
  productline_id    INTEGER     NOT NULL,
  productline_name  VARCHAR(50),
  CONSTRAINT productline_pk PRIMARY KEY (productline_id)
);

CREATE TABLE product_t (
  product_id           INTEGER      NOT NULL,
  product_description  VARCHAR(50),
  product_finish       VARCHAR(20),
  standard_price       DECIMAL(6,2),
  productline_id       INTEGER,
  CONSTRAINT product_pk PRIMARY KEY (product_id),
  CONSTRAINT product_fk1 FOREIGN KEY (productline_id) REFERENCES productline_t (productline_id)
);

CREATE TABLE order_t (
  order_id     INTEGER  NOT NULL,
  order_date   DATE     DEFAULT CURRENT_DATE,
  customer_id  INTEGER,
  CONSTRAINT order_pk PRIMARY KEY (order_id),
  CONSTRAINT order_fk1 FOREIGN KEY (customer_id) REFERENCES customer_t (customer_id)
);

CREATE TABLE orderline_t (
  order_id          INTEGER  NOT NULL,
  product_id        INTEGER  NOT NULL,
  ordered_quantity  INTEGER,
  CONSTRAINT orderline_pk PRIMARY KEY (order_id, product_id),
  CONSTRAINT orderline_fk1 FOREIGN KEY (order_id) REFERENCES order_t (order_id),
  CONSTRAINT orderline_fk2 FOREIGN KEY (product_id) REFERENCES product_t (product_id)
);

-- Some slides call the order line table order_line_t; this view makes both names work.
CREATE VIEW order_line_t AS SELECT * FROM orderline_t;

INSERT INTO customer_t VALUES
  (1,  'Contemporary Casuals',     '1355 S Hines Blvd',      'Gainesville',   'FL', '32601-2871'),
  (2,  'Value Furniture',          '15145 S.W. 17th St.',    'Plano',         'TX', '75094-7743'),
  (3,  'Home Furnishings',         '1900 Allard Ave.',       'Albany',        'NY', '12209-1125'),
  (4,  'Eastern Furniture',        '1925 Beltline Rd.',      'Carteret',      'NJ', '07008-3188'),
  (5,  'Impressions',              '5585 Westcott Ct.',      'Sacramento',    'CA', '94206-4056'),
  (6,  'Furniture Gallery',        '325 Flatiron Dr.',       'Boulder',       'CO', '80514-4432'),
  (7,  'Period Furniture',         '394 Rainbow Dr.',        'Seattle',       'WA', '97954-5589'),
  (8,  'California Classics',      '816 Peach Rd.',          'Santa Clara',   'CA', '96915-7754'),
  (9,  'M and H Casual Furniture', '3709 First Street',      'Clearwater',    'FL', '34620-2314'),
  (10, 'Seminole Interiors',       '2400 Rocky Point Dr.',   'Seminole',      'FL', '34646-4423'),
  (11, 'American Euro Lifestyles', '2424 Missouri Ave N.',   'Prospect Park', 'NJ', '07508-5621'),
  (12, 'Battle Creek Furniture',   '345 Capitol Ave. SW',    'Battle Creek',  'MI', '49015-3401'),
  (13, 'Heritage Furnishings',     '66789 College Ave.',     'Carlisle',      'PA', '17013-8834'),
  (14, 'Kaneohe Homes',            '112 Kiowai St.',         'Kaneohe',       'HI', '96744-2537'),
  (15, 'Mountain Scenes',          '4132 Main Street',       'Ogden',         'UT', '84403-4432');

INSERT INTO productline_t VALUES
  (1, 'Classic Furniture'), (2, 'Rustic Furniture'), (3, 'Dining Room');

INSERT INTO product_t VALUES
  (1,  'End Table',            'Cherry',        175.00, 1),
  (2,  'Coffee Table',         'Natural Ash',   200.00, 2),
  (3,  'Computer Desk',        'Natural Ash',   375.00, 2),
  (4,  'Entertainment Center', 'Natural Maple', 650.00, 3),
  (5,  'Writers Desk',         'Cherry',        325.00, 1),
  (6,  '8-Drawer Desk',        'White Ash',     750.00, 2),
  (7,  'Dining Table',         'Natural Ash',   800.00, 3),
  (8,  'Computer Desk',        'Walnut',        250.00, 3),
  (9,  'Bookcase',             'White Oak',     300.00, 1),
  (10, 'Nightstand',           'White Oak',     150.00, 2),
  (11, 'Rocking Chair',        'Pine',          210.00, 2),
  (12, 'China Cabinet',        'Cherry',        950.00, 3);

INSERT INTO order_t VALUES
  (1001, '2010-10-21', 1),  (1002, '2010-10-21', 8),  (1003, '2010-10-22', 15),
  (1004, '2010-10-22', 5),  (1005, '2010-10-24', 3),  (1006, '2010-10-24', 2),
  (1007, '2010-10-27', 11), (1008, '2010-10-30', 12), (1009, '2010-11-05', 4),
  (1010, '2010-11-05', 1),  (1011, '2010-11-08', 4),  (1012, '2010-11-09', 6),
  (1013, '2010-11-12', 3);

INSERT INTO orderline_t VALUES
  (1001, 1, 2), (1001, 2, 2), (1001, 4, 1),
  (1002, 3, 5),
  (1003, 3, 3),
  (1004, 6, 2), (1004, 8, 2),
  (1005, 4, 3),
  (1006, 4, 1), (1006, 5, 2), (1006, 7, 2),
  (1007, 1, 3), (1007, 2, 2),
  (1008, 3, 3), (1008, 8, 3),
  (1009, 4, 2), (1009, 7, 3),
  (1010, 8, 10),
  (1011, 5, 1), (1011, 9, 2),
  (1012, 1, 4), (1012, 10, 2),
  (1013, 9, 1);

-- Departments and employees (EXISTS vs NOT IN demo, self-join demo)
CREATE TABLE department_t (
  department_id    INTEGER NOT NULL,
  department_name  VARCHAR(25),
  CONSTRAINT department_pk PRIMARY KEY (department_id)
);
INSERT INTO department_t VALUES (10, 'Sales'), (20, 'IT'), (30, 'HR');

CREATE TABLE employee_t (
  employee_id    INTEGER NOT NULL,
  employee_name  VARCHAR(25),
  salary         DECIMAL(8,2),
  department_id  INTEGER,
  supervisor_id  INTEGER,
  CONSTRAINT employee_pk PRIMARY KEY (employee_id),
  CONSTRAINT employee_fk1 FOREIGN KEY (department_id) REFERENCES department_t (department_id),
  CONSTRAINT employee_fk2 FOREIGN KEY (supervisor_id) REFERENCES employee_t (employee_id)
);
INSERT INTO employee_t VALUES
  (100, 'Grace',  95000, 10, NULL),
  (101, 'John',   65000, 10, 100),
  (102, 'Mary',   75000, 20, 100),
  (103, 'Anna',   40000, NULL, 102),
  (104, 'Mike',   45000, 10, 101),
  (105, 'Soran',  80000, 20, 102);
