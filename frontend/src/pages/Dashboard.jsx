import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi, errorMessage } from '../services/api.js';
import { fmtDate } from '../services/format.js';
import Avatar from '../components/Avatar.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    studentApi.stats().then((r) => setStats(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return <div className="center-block"><div className="spinner" /></div>;

  const max = Math.max(1, ...stats.byClass.map((c) => c.count));
  const pct = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <Link to="/students/new" className="btn btn-primary">Add student</Link>
      </div>

      <div className="stat-grid">
        <Link to="/students" className="stat card"><span className="stat-num">{stats.total}</span><span>Registered students</span></Link>
        <Link to="/students?gender=Male" className="stat card"><span className="stat-num">{stats.male}</span><span>Male ({pct(stats.male)}%)</span></Link>
        <Link to="/students?gender=Female" className="stat card"><span className="stat-num">{stats.female}</span><span>Female ({pct(stats.female)}%)</span></Link>
        <Link to="/students?gender=Other" className="stat card"><span className="stat-num">{stats.other}</span><span>Other ({pct(stats.other)}%)</span></Link>
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card-head"><h2>Recently added</h2><Link to="/students">View all</Link></div>
          {stats.recent.length === 0 ? (
            <div className="empty">No students yet. <Link to="/students/new">Add the first student</Link>.</div>
          ) : (
            <ul className="recent-list">
              {stats.recent.map((s) => (
                <li key={s._id}>
                  <Avatar student={s} />
                  <div className="grow">
                    <Link to={`/students/${s._id}`} className="strong">{s.fullName}</Link>
                    <div className="muted">Roll {s.rollNumber} - Class {s.className}</div>
                  </div>
                  <span className="muted">{fmtDate(s.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h2>Students per class</h2></div>
          {stats.byClass.length === 0 ? (
            <div className="empty">Class numbers appear here once students are added.</div>
          ) : (
            <ul className="bars">
              {stats.byClass.map((c) => (
                <li key={c.className}>
                  <Link to={`/students?className=${encodeURIComponent(c.className)}`}>Class {c.className}</Link>
                  <div className="bar"><div style={{ width: `${(c.count / max) * 100}%` }} /></div>
                  <span>{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
