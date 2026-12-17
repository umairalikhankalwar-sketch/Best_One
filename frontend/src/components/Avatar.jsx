import { initials } from '../services/format.js';

export default function Avatar({ student, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.38 };
  return student.profileImage ? (
    <img className="avatar" style={style} src={student.profileImage} alt={student.fullName} />
  ) : (
    <span className="avatar avatar-fallback" style={style} aria-hidden="true">{initials(student.fullName)}</span>
  );
}
