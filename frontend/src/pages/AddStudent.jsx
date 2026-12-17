import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import { studentApi, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function AddStudent() {
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const submit = async (fd) => {
    setBusy(true); setServerErrors({});
    try {
      const { data } = await studentApi.create(fd);
      toast.success(`${data.fullName} was added`);
      navigate('/students');
    } catch (e) {
      setServerErrors(e.response?.data?.errors || {});
      toast.error(errorMessage(e));
    } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head"><h1>Add student</h1></div>
      <StudentForm submitLabel="Save student" submitting={busy} serverErrors={serverErrors}
        onSubmit={submit} onCancel={() => navigate('/students')} />
    </>
  );
}
