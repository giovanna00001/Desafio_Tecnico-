import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { AUTHOR_NAME, resources } from './config.js';
import ResourcePage from './ResourcePage.jsx';
import Reports from './Reports.jsx';

export default function App() {
  return (
    <div className="layout">
      <header>
        <h1>Course Management</h1>
        <nav>
          {Object.entries(resources).map(([key, r]) => (
            <NavLink key={key} to={`/${key}`}>{r.label}</NavLink>
          ))}
          <NavLink to="/reports">Reports</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/courses" replace />} />
          {Object.keys(resources).map((key) => (
            <Route key={key} path={`/${key}`} element={<ResourcePage key={key} name={key} />} />
          ))}
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>

      <footer>
        Practical test XPTO Tecnologia &middot; Developed by <strong>{AUTHOR_NAME}</strong> &middot;{' '}
        <a href="/api-docs" target="_blank" rel="noreferrer">API docs (Swagger)</a>
      </footer>
    </div>
  );
}
