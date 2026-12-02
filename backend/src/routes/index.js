const express = require('express');
const db = require('../db');
const crud = require('../crud');
const queries = require('../reports');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const resources = {
  users: { table: 'users', fields: ['name', 'email', 'status'], required: ['name', 'email'] },
  courses: {
    table: 'courses',
    fields: ['code', 'title', 'description', 'user_id'],
    required: ['code', 'title', 'user_id'],
    filters: ['user_id'],
  },
  modules: {
    table: 'modules',
    fields: ['course_id', 'user_id', 'title', 'description'],
    required: ['course_id', 'user_id', 'title'],
    filters: ['course_id', 'user_id'],
  },
  contents: {
    table: 'contents',
    fields: ['module_id', 'title', 'content'],
    required: ['module_id', 'title', 'content'],
    filters: ['module_id'],
  },
};

// validate :id on every route
router.param('id', (req, res, next, id) =>
  Number.isInteger(Number(id)) && Number(id) > 0
    ? next()
    : res.status(400).json({ error: 'Invalid id' })
);

for (const [name, config] of Object.entries(resources)) {
  const h = crud(config);
  router.get(`/${name}`, wrap(h.list));
  router.post(`/${name}`, wrap(h.create));
  router.get(`/${name}/:id`, wrap(h.get));
  router.put(`/${name}/:id`, wrap(h.update));
  router.patch(`/${name}/:id`, wrap(h.update));
  router.delete(`/${name}/:id`, wrap(h.remove));
}

// Register that a user watched a content
router.post(
  '/contents/:id/views',
  wrap(async (req, res) => {
    const { user_id } = req.body || {};
    if (!user_id) return res.status(400).json({ error: 'Missing required fields: user_id' });
    await db('content_views')
      .insert({ user_id, content_id: req.params.id })
      .onConflict(['user_id', 'content_id'])
      .ignore();
    res.status(201).json({ user_id: Number(user_id), content_id: Number(req.params.id) });
  })
);

// Reports
router.get(
  '/reports/contents/:id/viewers',
  wrap(async (req, res) => {
    const result = await db.raw(queries['content-viewers'], [req.params.id]);
    res.json(result.rows);
  })
);

for (const key of ['users-with-most-courses', 'course-with-most-contents', 'courses-summary', 'contents-with-course']) {
  router.get(
    `/reports/${key}`,
    wrap(async (req, res) => res.json((await db.raw(queries[key])).rows))
  );
}

module.exports = router;
