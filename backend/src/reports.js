// Same queries as sql/reports.sql
module.exports = {
  'users-with-most-courses': `
    SELECT u.id, u.name, u.email, COUNT(c.id)::int AS total_courses
    FROM users u
    LEFT JOIN courses c ON c.user_id = u.id
    GROUP BY u.id
    ORDER BY total_courses DESC, u.name ASC`,

  'course-with-most-contents': `
    WITH totals AS (
      SELECT c.id, c.code, c.title, COUNT(ct.id)::int AS total_contents
      FROM courses c
      LEFT JOIN modules m ON m.course_id = c.id
      LEFT JOIN contents ct ON ct.module_id = m.id
      GROUP BY c.id
    )
    SELECT * FROM totals
    WHERE total_contents = (SELECT MAX(total_contents) FROM totals)
    ORDER BY id`,

  'courses-summary': `
    SELECT c.id, c.code, c.title,
           COUNT(DISTINCT m.id)::int AS total_modules,
           COUNT(ct.id)::int         AS total_contents
    FROM courses c
    LEFT JOIN modules m ON m.course_id = c.id
    LEFT JOIN contents ct ON ct.module_id = m.id
    GROUP BY c.id
    ORDER BY c.id`,

  'contents-with-course': `
    SELECT ct.id, ct.title AS content_title, m.title AS module_title, c.title AS course_title
    FROM contents ct
    JOIN modules m ON m.id = ct.module_id
    JOIN courses c ON c.id = m.course_id
    ORDER BY c.id, m.id, ct.id`,

  'content-viewers': `
    SELECT u.id, u.name, u.email, cv.watched_at
    FROM content_views cv
    JOIN users u ON u.id = cv.user_id
    WHERE cv.content_id = ?
    ORDER BY cv.watched_at`,
};
