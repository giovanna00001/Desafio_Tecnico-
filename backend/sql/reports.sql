-- SQL 01: users with the most courses
SELECT u.id, u.name, u.email, COUNT(c.id)::int AS total_courses
FROM users u
LEFT JOIN courses c ON c.user_id = u.id
GROUP BY u.id
ORDER BY total_courses DESC, u.name ASC;

-- SQL 02: course with the most contents (returns all courses on a tie)
WITH totals AS (
  SELECT c.id, c.code, c.title, COUNT(ct.id)::int AS total_contents
  FROM courses c
  LEFT JOIN modules m ON m.course_id = c.id
  LEFT JOIN contents ct ON ct.module_id = m.id
  GROUP BY c.id
)
SELECT * FROM totals
WHERE total_contents = (SELECT MAX(total_contents) FROM totals)
ORDER BY id;

-- SQL 03: all courses with total modules and total contents (single query)
SELECT c.id, c.code, c.title,
       COUNT(DISTINCT m.id)::int AS total_modules,
       COUNT(ct.id)::int         AS total_contents
FROM courses c
LEFT JOIN modules m ON m.course_id = c.id
LEFT JOIN contents ct ON ct.module_id = m.id
GROUP BY c.id
ORDER BY c.id;

-- SQL 04: all contents with the course name (single query)
SELECT ct.id, ct.title AS content_title, m.title AS module_title, c.title AS course_title
FROM contents ct
JOIN modules m ON m.id = ct.module_id
JOIN courses c ON c.id = m.course_id
ORDER BY c.id, m.id, ct.id;

-- SQL 05: users who already watched content ID = 2
-- (uses the extra table content_views, a many-to-many between users and contents)
SELECT u.id, u.name, u.email, cv.watched_at
FROM content_views cv
JOIN users u ON u.id = cv.user_id
WHERE cv.content_id = 2
ORDER BY cv.watched_at;
