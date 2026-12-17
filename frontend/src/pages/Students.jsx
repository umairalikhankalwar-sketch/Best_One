import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { studentApi, errorMessage } from '../services/api.js';
import { fmtDate } from '../services/format.js';
import { useToast } from '../context/ToastContext.jsx';
import Avatar from '../components/Avatar.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

const LIMIT = 10;

export default function Students() {
  const toast = useToast();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({
    search: '', className: params.get('className') || '', gender: params.get('gender') || '',
    department: '', sort: 'createdAt:desc',
  });
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ students: [], total: 0, pages: 1 });
  const [options, setOptions] = useState({ classes: [], departments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { const t = setTimeout(() => setDebounced(filters.search), 350); return () => clearTimeout(t); }, [filters.search]);
  useEffect(() => { studentApi.filters().then((r) => setOptions(r.data)).catch(() => {}); }, []);

  const query = useCallback(() => {
    const [sortBy, order] = filters.sort.split(':');
    return { search: debounced, className: filters.className, gender: filters.gender, department: filters.department, sortBy, order };
  }, [debounced, filters.className, filters.gender, filters.department, filters.sort]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await studentApi.list({ ...query(), page, limit: LIMIT });
      setData(r.data);
      if (page > r.data.pages) setPage(r.data.pages);
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [query, page]);

  useEffect(() => { load(); }, [load]);

  const change = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };
  const hasFilters = filters.search || filters.className || filters.gender || filters.department;
  const clear = () => { setFilters({ ...filters, search: '', className: '', gender: '', department: '' }); setPage(1); };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await studentApi.remove(toDelete._id);
      toast.success(`${toDelete.fullName} was deleted`);
      setToDelete(null);
      load();
    } catch (e) { toast.error(errorMessage(e)); }
    finally { setDeleting(false); }
  };

  const exportCsv = async () => {
    try {
      const r = await studentApi.exportCsv(query());
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url; a.download = 'students.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast.error(errorMessage(e)); }
  };

  return (
    <>
      <div className="page-head">
        <h1>All students</h1>
        <div className="row-gap">
          <button className="btn btn-ghost" onClick={exportCsv} disabled={data.total === 0}>Export CSV</button>
          <Link to="/students/new" className="btn btn-primary">Add student</Link>
        </div>
      </div>

      <div className="card toolbar">
        <input type="search" className="search" placeholder="Search name, roll no., email or registration no."
          value={filters.search} onChange={change('search')} aria-label="Search students" />
        <select value={filters.className} onChange={change('className')} aria-label="Filter by class">
          <option value="">All classes</option>
          {options.classes.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <select value={filters.department} onChange={change('department')} aria-label="Filter by department">
          <option value="">All departments</option>
          {options.departments.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select value={filters.gender} onChange={change('gender')} aria-label="Filter by gender">
          <option value="">All genders</option><option>Male</option><option>Female</option><option>Other</option>
        </select>
        <select value={filters.sort} onChange={change('sort')} aria-label="Sort students">
          <option value="createdAt:desc">Newest added</option>
          <option value="fullName:asc">Name A to Z</option>
          <option value="fullName:desc">Name Z to A</option>
          <option value="admissionDate:desc">Admission: latest first</option>
          <option value="admissionDate:asc">Admission: earliest first</option>
        </select>
        {hasFilters && <button className="btn btn-ghost btn-sm" onClick={clear}>Clear filters</button>}
      </div>

      {error && <div className="alert alert-error">{error} <button className="link-btn" onClick={load}>Try again</button></div>}

      <div className="card table-card">
        {loading && <div className="table-loading"><div className="spinner" /></div>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Photo</th><th>Name</th><th>Roll no.</th><th>Email</th><th>Phone</th><th>Gender</th><th>Class</th><th>Admitted</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s._id}>
                  <td><Avatar student={s} size={36} /></td>
                  <td className="strong">{s.fullName}</td>
                  <td>{s.rollNumber}</td>
                  <td>{s.email}</td>
                  <td>{s.phone}</td>
                  <td>{s.gender}</td>
                  <td>{s.className}</td>
                  <td>{fmtDate(s.admissionDate)}</td>
                  <td>
                    <div className="row-gap">
                      <Link className="btn btn-ghost btn-sm" to={`/students/${s._id}`}>View</Link>
                      <Link className="btn btn-ghost btn-sm" to={`/students/${s._id}/edit`}>Edit</Link>
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => setToDelete(s)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && data.students.length === 0 && (
          <div className="empty">
            {hasFilters ? 'No students match these filters. Try a different search or clear the filters.'
              : <>No students yet. <Link to="/students/new">Add the first student</Link>.</>}
          </div>
        )}
        <Pagination page={page} pages={data.pages} total={data.total} limit={LIMIT} onChange={setPage} />
      </div>

      {toDelete && (
        <ConfirmModal title="Delete this student?"
          message={`${toDelete.fullName} (roll ${toDelete.rollNumber}) will be removed permanently. This cannot be undone.`}
          busy={deleting} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
      )}
    </>
  );
}
