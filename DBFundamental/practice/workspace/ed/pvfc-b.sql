-- Additional boundary cases for the Week 7 product exercises; run after 01_pvfc_lecture.sql.
INSERT INTO productline_t (productlineid, productlinename) VALUES (90, 'Practice boundary'), (91, 'Practice single');
INSERT INTO product_t (productid, productlineid, productdescription, productfinish, productstandardprice, productonhand) VALUES
 (90, 90, 'Practice lower boundary', 'Oak', 150, 0),
 (91, 90, 'Practice upper boundary', 'Oak', 375, 0),
 (92, 91, 'Practice singleton', 'Pine', 400, 0);
