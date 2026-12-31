import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, hostel, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark">M</span>
          <span className="brand-text">MessMate</span>
        </div>

        {user && (
          <div className="nav-right">
            {hostel && <span className="hostel-pill">{hostel.name}</span>}
            <span className="role-tag">{user.role === 'staff' ? 'Kitchen Staff' : 'Resident'}</span>
            <button id="logout-btn" className="btn btn-ghost btn-sm" onClick={logout}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
