const AUTHOR = 'SEU NOME AQUI';

const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const errorResponse = {
  description: 'Error',
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
};
const jsonBody = (schema) => ({ content: { 'application/json': { schema } } });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const timestamps = {
  created_at: { type: 'string', format: 'date-time' },
  updated_at: { type: 'string', format: 'date-time' },
};

const resources = {
  users: {
    schema: 'User',
    props: {
      name: { type: 'string', example: 'Alice Johnson' },
      email: { type: 'string', format: 'email', example: 'alice@example.com' },
      status: { type: 'string', enum: ['active', 'inactive'] },
    },
    required: ['name', 'email'],
    filters: [],
  },
  courses: {
    schema: 'Course',
    props: {
      code: { type: 'string', example: 'NODE-101' },
      title: { type: 'string' },
      description: { type: 'string' },
      user_id: { type: 'integer' },
    },
    required: ['code', 'title', 'user_id'],
    filters: ['user_id'],
  },
  modules: {
    schema: 'Module',
    props: {
      course_id: { type: 'integer' },
      user_id: { type: 'integer' },
      title: { type: 'string' },
      description: { type: 'string' },
    },
    required: ['course_id', 'user_id', 'title'],
    filters: ['course_id', 'user_id'],
  },
  contents: {
    schema: 'Content',
    props: { module_id: { type: 'integer' }, title: { type: 'string' }, content: { type: 'string' } },
    required: ['module_id', 'title', 'content'],
    filters: ['module_id'],
  },
};

const paths = {};
const schemas = {
  Error: { type: 'object', properties: { error: { type: 'string' } } },
};

for (const [name, r] of Object.entries(resources)) {
  const tag = name[0].toUpperCase() + name.slice(1);
  schemas[r.schema] = {
    type: 'object',
    properties: { id: { type: 'integer' }, ...r.props, ...timestamps },
  };
  schemas[`${r.schema}Input`] = { type: 'object', required: r.required, properties: r.props };

  paths[`/${name}`] = {
    get: {
      tags: [tag],
      summary: `List ${name}`,
      parameters: r.filters.map((f) => ({ name: f, in: 'query', schema: { type: 'integer' } })),
      responses: { 200: { description: 'OK', ...jsonBody({ type: 'array', items: ref(r.schema) }) } },
    },
    post: {
      tags: [tag],
      summary: `Create ${r.schema}`,
      requestBody: { required: true, ...jsonBody(ref(`${r.schema}Input`)) },
      responses: { 201: { description: 'Created', ...jsonBody(ref(r.schema)) }, 400: errorResponse, 409: errorResponse },
    },
  };
  paths[`/${name}/{id}`] = {
    get: {
      tags: [tag],
      summary: `Get ${r.schema} by id`,
      parameters: [idParam],
      responses: { 200: { description: 'OK', ...jsonBody(ref(r.schema)) }, 404: errorResponse },
    },
    put: {
      tags: [tag],
      summary: `Update ${r.schema}`,
      parameters: [idParam],
      requestBody: { required: true, ...jsonBody(ref(`${r.schema}Input`)) },
      responses: { 200: { description: 'OK', ...jsonBody(ref(r.schema)) }, 404: errorResponse },
    },
    delete: {
      tags: [tag],
      summary: `Delete ${r.schema}`,
      parameters: [idParam],
      responses: { 204: { description: 'Deleted' }, 404: errorResponse, 409: errorResponse },
    },
  };
}

paths['/contents/{id}/views'] = {
  post: {
    tags: ['Contents'],
    summary: 'Register that a user watched a content',
    parameters: [idParam],
    requestBody: {
      required: true,
      ...jsonBody({ type: 'object', required: ['user_id'], properties: { user_id: { type: 'integer' } } }),
    },
    responses: { 201: { description: 'Registered' }, 400: errorResponse },
  },
};

const report = (summary, extra = {}) => ({
  get: { tags: ['Reports'], summary, ...extra, responses: { 200: { description: 'OK' } } },
});
paths['/reports/users-with-most-courses'] = report('SQL 01 - Users ordered by number of courses');
paths['/reports/course-with-most-contents'] = report('SQL 02 - Course with the most contents');
paths['/reports/courses-summary'] = report('SQL 03 - Courses with total modules and contents');
paths['/reports/contents-with-course'] = report('SQL 04 - All contents with course name');
paths['/reports/contents/{id}/viewers'] = report('SQL 05 - Users who watched a content', {
  parameters: [idParam],
});

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Course Management API',
    version: '1.0.0',
    description: `Practical test - XPTO Tecnologia. Developed by ${AUTHOR}.`,
    contact: { name: AUTHOR },
  },
  servers: [{ url: '/api' }],
  paths,
  components: { schemas },
};
