import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../app/AuthContext';
import { 
  LogOut, 
  LayoutDashboard, 
  Package, 
  ClipboardList, 
  ShoppingBag, 
  LogIn, 
  UserPlus,
  BookOpen
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin, isStudent } = useAuth();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <BookOpen size={24} />
        <span>Stationery Management System</span>
      </div>

      <ul className="navbar-nav">
        {isAuthenticated ? (
          <>
            {/* Common Authenticated Links or role specific */}
            {isAdmin && (
              <>
                <li>
                  <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/inventory" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <Package />
                    <span>Inventory</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/requests" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <ClipboardList />
                    <span>Requests</span>
                  </NavLink>
                </li>
              </>
            )}

            {isStudent && (
              <>
                <li>
                  <NavLink to="/student/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/student/catalog" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <ShoppingBag />
                    <span>Catalog</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/student/requests" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <ClipboardList />
                    <span>My Requests</span>
                  </NavLink>
                </li>
              </>
            )}
          </>
        ) : (
          <>
            <li>
              <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <LogIn />
                <span>Login</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/register" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <UserPlus />
                <span>Register</span>
              </NavLink>
            </li>
          </>
        )}
      </ul>

      {isAuthenticated && (
        <div className="navbar-user">
          <div className="user-badge">
            <span className="user-email">{user.email}</span>
            <span className="role-tag">{user.role}</span>
          </div>
          <button className="btn-logout" onClick={handleLogoutClick}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
