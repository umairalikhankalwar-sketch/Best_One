import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import { studentApi, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    studentApi.get(id).then((r) => setStudent(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const submit = async (fd) => {
    setBusy(true); setServerErrors({});
    try {
      const { data } = await studentApi.update(id, fd);
      toast.success(`${data.fullName} was updated`);
      navigate(`/students/${id}`);
    } catch (e) {
      setServerErrors(e.response?.data?.errors || {});
      toast.error(errorMessage(e));
    } finally { setBusy(false); }
  };

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!student) return <div className="center-block"><div className="spinner" /></div>;

  return (
    <>
      <div className="page-head"><h1>Edit {student.fullName}</h1></div>
      <StudentForm initial={student} submitLabel="Save changes" submitting={busy} serverErrors={serverErrors}
        onSubmit={submit} onCancel={() => navigate(-1)} />
    </>
  );
}
