import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { studentApi, errorMessage } from '../services/api.js';
import { fmtDate } from '../services/format.js';
import { useToast } from '../context/ToastContext.jsx';
import Avatar from '../components/Avatar.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    studentApi.get(id).then((r) => setS(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const remove = async () => {
    setDeleting(true);
    try {
      await studentApi.remove(id);
      toast.success(`${s.fullName} was deleted`);
      navigate('/students');
    } catch (e) { toast.error(errorMessage(e)); setDeleting(false); }
  };

  if (error) return <div className="alert alert-error">{error} <Link to="/students">Back to students</Link></div>;
  if (!s) return <div className="center-block"><div className="spinner" /></div>;

  const rows = [
    ['Father name', s.fatherName], ['Roll number', s.rollNumber], ['Registration number', s.registrationNumber],
    ['Email', s.email], ['Phone', s.phone], ['Gender', s.gender], ['Date of birth', fmtDate(s.dateOfBirth)],
    ['Class / grade', s.className], ['Department', s.department], ['Admission date', fmtDate(s.admissionDate)],
    ['Address', s.address], ['Record created', fmtDate(s.createdAt)], ['Last updated', fmtDate(s.updatedAt)],
  ];

  return (
    <>
      <div className="page-head no-print">
        <h1>Student details</h1>
        <div className="row-gap">
          <button className="btn btn-ghost" onClick={() => window.print()}>Print</button>
          <Link className="btn btn-ghost" to={`/students/${id}/edit`}>Edit</Link>
          <button className="btn btn-danger" onClick={() => setConfirm(true)}>Delete</button>
        </div>
      </div>
      <article className="card detail">
        <div className="detail-head">
          <Avatar student={s} size={96} />
          <div>
            <h2>{s.fullName}</h2>
            <div className="muted">Class {s.className} - {s.department}</div>
          </div>
        </div>
        <dl className="detail-grid">
          {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        </dl>
      </article>
      <Link to="/students" className="back-link no-print">Back to all students</Link>
      {confirm && (
        <ConfirmModal title="Delete this student?"
          message={`${s.fullName} (roll ${s.rollNumber}) will be removed permanently. This cannot be undone.`}
          busy={deleting} onConfirm={remove} onCancel={() => setConfirm(false)} />
      )}
    </>
  );
}
