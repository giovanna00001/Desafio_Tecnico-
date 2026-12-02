const db = require('./db');

// Small factory that builds the 5 CRUD handlers for a table.
module.exports = function crud({ table, fields, required = [], filters = [], orderBy = 'id' }) {
  const pick = (body = {}) =>
    Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

  const notFound = (res) => res.status(404).json({ error: `${table} record not found` });

  return {
    async list(req, res) {
      const query = db(table).orderBy(orderBy);
      filters.forEach((f) => {
        if (req.query[f] !== undefined && req.query[f] !== '') query.where(f, req.query[f]);
      });
      res.json(await query);
    },

    async get(req, res) {
      const row = await db(table).where({ id: req.params.id }).first();
      return row ? res.json(row) : notFound(res);
    },

    async create(req, res) {
      const data = pick(req.body);
      const missing = required.filter((f) => data[f] === undefined || data[f] === '');
      if (missing.length) {
        return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
      }
      const [row] = await db(table).insert(data).returning('*');
      res.status(201).json(row);
    },

    async update(req, res) {
      const data = pick(req.body);
      if (!Object.keys(data).length) return res.status(400).json({ error: 'No valid fields to update' });
      const [row] = await db(table)
        .where({ id: req.params.id })
        .update({ ...data, updated_at: db.fn.now() })
        .returning('*');
      return row ? res.json(row) : notFound(res);
    },

    async remove(req, res) {
      const count = await db(table).where({ id: req.params.id }).del();
      return count ? res.status(204).end() : notFound(res);
    },
  };
};
