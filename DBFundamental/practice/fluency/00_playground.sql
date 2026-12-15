-- Try changing the status, then inspect one table at a time with SELECT *.
SELECT o.order_id, c.customer_name, SUM(l.qty * l.unit_price) AS amount
FROM customers c JOIN orders o USING (customer_id)
JOIN lines l USING (order_id)
WHERE o.status = 'paid'
GROUP BY o.order_id, c.customer_name
ORDER BY amount DESC, o.order_id;
