import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-2xl font-bold">
            MicroCourses LMS
          </Link>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {user.role === 'learner' && (
                  <>
                    <Link to="/courses" className="hover:text-primary-200">
                      Courses
                    </Link>
                    <Link to="/progress" className="hover:text-primary-200">
                      My Progress
                    </Link>
                  </>
                )}

                {user.role === 'creator' && (
                  <>
                    {!user.approvedCreator ? (
                      <Link to="/creator/apply" className="hover:text-primary-200">
                        Apply as Creator
                      </Link>
                    ) : (
                      <Link to="/creator/dashboard" className="hover:text-primary-200">
                        Creator Dashboard
                      </Link>
                    )}
                  </>
                )}

                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="hover:text-primary-200">
                    Admin Dashboard
                  </Link>
                )}

                <span className="text-sm text-primary-200">
                  {user.email} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-primary-700 hover:bg-primary-800 px-4 py-2 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-primary-200">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-700 hover:bg-primary-800 px-4 py-2 rounded"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
