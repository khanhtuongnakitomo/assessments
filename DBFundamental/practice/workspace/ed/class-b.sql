-- Empty groups, a tie for largest quantity, and a collection across orders.
INSERT INTO department_t VALUES (40, 'Support');
INSERT INTO employee_t VALUES (106, 'Mai', 110000, 20, 102);
INSERT INTO productline_t VALUES (4, 'Outdoor');
INSERT INTO product_t VALUES (13, 'Bench', 'Cherry', 950, 2);
INSERT INTO order_t VALUES (1014, '2010-11-14', 1), (1015, '2010-11-15', 1);
INSERT INTO orderline_t VALUES (1014, 5, 10), (1015, 9, 1), (1015, 13, 2);
