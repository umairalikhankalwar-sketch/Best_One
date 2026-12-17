import { useMemo, useState } from 'react';
import { toInputDate } from '../services/format.js';

const EMPTY = {
  fullName: '', fatherName: '', rollNumber: '', registrationNumber: '', email: '', phone: '',
  gender: '', dateOfBirth: '', className: '', department: '', address: '', admissionDate: '',
};
const REQUIRED = {
  fullName: 'Full name', fatherName: 'Father name', rollNumber: 'Roll number',
  registrationNumber: 'Registration number', email: 'Email address', phone: 'Phone number',
  gender: 'Gender', dateOfBirth: 'Date of birth', className: 'Class / grade',
  department: 'Department', address: 'Address', admissionDate: 'Admission date',
};

export function validate(v) {
  const e = {};
  Object.entries(REQUIRED).forEach(([k, label]) => { if (!String(v[k] || '').trim()) e[k] = `${label} is required`; });
  if (!e.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (!e.phone && !/^\+?[0-9\s-]{7,15}$/.test(v.phone)) e.phone = 'Enter a valid phone number (7-15 digits)';
  if (!e.dateOfBirth && new Date(v.dateOfBirth) > new Date()) e.dateOfBirth = 'Date of birth cannot be in the future';
  return e;
}

export default function StudentForm({ initial, submitLabel, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    ...(initial
      ? { ...initial, dateOfBirth: toInputDate(initial.dateOfBirth), admissionDate: toInputDate(initial.admissionDate) }
      : { admissionDate: toInputDate(new Date()) }),
  }));
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileError, setFileError] = useState('');

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  const shownImage = preview || (!removeImage && initial?.profileImage) || '';
  const err = (k) => errors[k] || serverErrors[k];

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const pickFile = (e) => {
    const f = e.target.files[0];
    setFileError('');
    if (!f) return setFile(null);
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setFileError('Use a JPG, PNG or WEBP image');
    if (f.size > 2 * 1024 * 1024) return setFileError('Image must be 2 MB or smaller');
    setFile(f);
    setRemoveImage(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const fd = new FormData();
    Object.keys(EMPTY).forEach((k) => fd.append(k, values[k].trim ? values[k].trim() : values[k]));
    if (file) fd.append('profileImage', file);
    if (removeImage && !file) fd.append('removeImage', 'true');
    onSubmit(fd);
  };

  const field = ({ name, label, type = 'text', full, children }) => (
    <div className={`field ${full ? 'full' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {children || <input id={name} type={type} value={values[name]} onChange={set(name)} className={err(name) ? 'invalid' : ''} />}
      {err(name) && <span className="field-error">{err(name)}</span>}
    </div>
  );

  return (
    <form className="card form-grid" onSubmit={submit} noValidate>
      {field({ name: 'fullName', label: 'Full name' })}
      {field({ name: 'fatherName', label: 'Father name' })}
      {field({ name: 'rollNumber', label: 'Roll number' })}
      {field({ name: 'registrationNumber', label: 'Registration number' })}
      {field({ name: 'email', label: 'Email address', type: 'email' })}
      {field({ name: 'phone', label: 'Phone number', type: 'tel' })}
      {field({ name: 'gender', label: 'Gender', children: (
<select id="gender" value={values.gender} onChange={set('gender')} className={err('gender') ? 'invalid' : ''}>
          <option value="">Select gender</option>
          <option>Male</option><option>Female</option><option>Other</option>
        </select>
) })}
      {field({ name: 'dateOfBirth', label: 'Date of birth', type: 'date' })}
      {field({ name: 'className', label: 'Class / grade' })}
      {field({ name: 'department', label: 'Department' })}
      {field({ name: 'admissionDate', label: 'Admission date', type: 'date' })}
      {field({ name: 'address', label: 'Address', full: true, children: (
<textarea id="address" rows="3" value={values.address} onChange={set('address')} className={err('address') ? 'invalid' : ''} />
) })}

      <div className="field full photo-field">
        <label htmlFor="photo">Photograph (optional)</label>
        <div className="photo-row">
          {shownImage ? <img className="photo-preview" src={shownImage} alt="Student preview" /> : <div className="photo-preview empty">No photo</div>}
          <div>
            <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} />
            <div className="hint">JPG, PNG or WEBP, up to 2 MB.</div>
            {(shownImage) && (
              <button type="button" className="link-btn" onClick={() => { setFile(null); setRemoveImage(true); }}>
                Remove photo
              </button>
            )}
            {fileError && <span className="field-error">{fileError}</span>}
          </div>
        </div>
      </div>

      <div className="form-actions full">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
