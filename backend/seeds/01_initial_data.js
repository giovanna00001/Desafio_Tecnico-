exports.seed = async (knex) => {
  await knex.raw('TRUNCATE content_views, contents, modules, courses, users RESTART IDENTITY CASCADE');

  const users = await knex('users')
    .insert([
      { name: 'Alice Johnson', email: 'alice@example.com' },
      { name: 'Bruno Silva', email: 'bruno@example.com' },
      { name: 'Carla Souza', email: 'carla@example.com' },
      { name: 'Daniel Costa', email: 'daniel@example.com', status: 'inactive' },
      { name: 'Eva Martins', email: 'eva@example.com' },
    ])
    .returning('id');
  const uid = (i) => users[i % users.length].id;

  // owner = index of the user who owns the course
  const plan = [
    { code: 'NODE-101', title: 'Node.js Fundamentals', modules: 5, contents: 3, owner: 0 },
    { code: 'REACT-101', title: 'React from Scratch', modules: 3, contents: 5, owner: 0 },
    { code: 'DOCKER-101', title: 'Docker for Developers', modules: 2, contents: 4, owner: 0 },
    { code: 'SQL-101', title: 'SQL Essentials', modules: 1, contents: 2, owner: 1 },
    { code: 'GIT-101', title: 'Git and GitHub', modules: 1, contents: 2, owner: 2 },
  ];

  for (const p of plan) {
    const [course] = await knex('courses')
      .insert({
        code: p.code,
        title: p.title,
        description: `Complete course: ${p.title}.`,
        user_id: uid(p.owner),
      })
      .returning('id');

    for (let m = 1; m <= p.modules; m++) {
      const [mod] = await knex('modules')
        .insert({
          course_id: course.id,
          user_id: uid(p.owner + m),
          title: `${p.title} - Module ${m}`,
          description: `Module ${m} of ${p.title}.`,
        })
        .returning('id');

      const contents = Array.from({ length: p.contents }, (_, k) => ({
        module_id: mod.id,
        title: `Lesson ${m}.${k + 1}`,
        content: `Content of lesson ${m}.${k + 1} from ${p.title}.`,
      }));
      await knex('contents').insert(contents);
    }
  }

  // who watched what (content id 2 watched by 3 users)
  await knex('content_views').insert([
    { user_id: uid(0), content_id: 1 },
    { user_id: uid(0), content_id: 2 },
    { user_id: uid(1), content_id: 2 },
    { user_id: uid(2), content_id: 2 },
    { user_id: uid(4), content_id: 5 },
  ]);
};
