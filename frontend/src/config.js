// Put your name here (or run ./set-name.sh "Your Name" in the project root)
export const AUTHOR_NAME = 'SEU NOME AQUI';

export const resources = {
  users: {
    label: 'Users',
    columns: ['id', 'name', 'email', 'status'],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] },
    ],
  },
  courses: {
    label: 'Courses',
    columns: ['id', 'code', 'title', 'user_id'],
    fields: [
      { name: 'code', label: 'Code', required: true },
      { name: 'title', label: 'Title', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'user_id', label: 'User', type: 'ref', ref: 'users', refLabel: 'name', required: true },
    ],
  },
  modules: {
    label: 'Modules',
    columns: ['id', 'course_id', 'title', 'user_id'],
    fields: [
      { name: 'course_id', label: 'Course', type: 'ref', ref: 'courses', refLabel: 'title', required: true },
      { name: 'user_id', label: 'User', type: 'ref', ref: 'users', refLabel: 'name', required: true },
      { name: 'title', label: 'Title', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  contents: {
    label: 'Contents',
    columns: ['id', 'module_id', 'title'],
    fields: [
      { name: 'module_id', label: 'Module', type: 'ref', ref: 'modules', refLabel: 'title', required: true },
      { name: 'title', label: 'Title', required: true },
      { name: 'content', label: 'Content', type: 'textarea', required: true },
    ],
  },
};

export const reports = [
  { key: 'users-with-most-courses', label: 'SQL 01 - Users with most courses' },
  { key: 'course-with-most-contents', label: 'SQL 02 - Course with most contents' },
  { key: 'courses-summary', label: 'SQL 03 - Courses summary' },
  { key: 'contents-with-course', label: 'SQL 04 - Contents with course' },
  { key: 'viewers', label: 'SQL 05 - Who watched a content', needsId: true },
];
