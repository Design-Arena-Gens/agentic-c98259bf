'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  permissions: string[];
}

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check for existing session
  useEffect(() => {
    const storedUser = localStorage.getItem('smartbook_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setIsLoggedIn(true);
      } catch {
        localStorage.removeItem('smartbook_user');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.data.user);
        setIsLoggedIn(true);
        localStorage.setItem('smartbook_user', JSON.stringify(data.data.user));
        localStorage.setItem('smartbook_token', data.data.token);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }

    setIsLoading(false);
  };

  const handleLogout = () => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('smartbook_user');
    localStorage.removeItem('smartbook_token');
  };

  if (!isLoggedIn) {
    return (
      <>
        <header className="header">
          <div className="container header-content">
            <Link href="/" className="logo">
              <div className="logo-icon">🤖</div>
              <h1>SmartBook AI</h1>
            </Link>
            <nav className="nav-links">
              <Link href="/" className="nav-link">Home</Link>
              <Link href="/booking" className="nav-link">Book Now</Link>
              <Link href="/admin" className="nav-link active">Admin</Link>
              <Link href="/dashboard" className="nav-link">Dashboard</Link>
            </nav>
          </div>
        </header>

        <main className="main-content">
          <div className="container" style={{ maxWidth: '400px' }}>
            <div className="card fade-in">
              <div className="card-header">
                <h2>🔐 Admin Login</h2>
              </div>
              <div className="card-body">
                {error && (
                  <div className="alert alert-danger">
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin}>
                  <div className="form-group">
                    <label className="form-label">Username</label>
                    <input
                      type="text"
                      className="form-input"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ width: '100%' }}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner"></span>
                        Logging in...
                      </>
                    ) : (
                      'Login'
                    )}
                  </button>
                </form>

                <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
                  <strong>Demo Credentials:</strong>
                  <br />
                  Admin: admin / admin123
                  <br />
                  Operator: operator / operator123
                </div>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">
            <div className="logo-icon">🤖</div>
            <h1>SmartBook AI</h1>
          </Link>
          <nav className="nav-links">
            <Link href="/" className="nav-link">Home</Link>
            <Link href="/booking" className="nav-link">Book Now</Link>
            <Link href="/admin" className="nav-link active">Admin</Link>
            <Link href="/dashboard" className="nav-link">Dashboard</Link>
            <button onClick={handleLogout} className="btn btn-sm btn-secondary">
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="alert alert-success fade-in">
            Welcome back, <strong>{user?.username}</strong>! You are logged in as <span className="badge badge-primary">{user?.role}</span>
          </div>

          <div className="card" style={{ marginTop: '1.5rem' }}>
            <div className="card-header">
              <h2>⚙️ Admin Control Panel</h2>
            </div>
            <div className="card-body">
              <div className="stats-grid">
                <Link href="/dashboard" className="stat-card" style={{ textDecoration: 'none', cursor: 'pointer' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
                  <div className="stat-label">Dashboard</div>
                  <div style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    View analytics and metrics
                  </div>
                </Link>

                <Link href="/admin/bookings" className="stat-card success" style={{ textDecoration: 'none', cursor: 'pointer' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📅</div>
                  <div className="stat-label">Manage Bookings</div>
                  <div style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    View and update booking status
                  </div>
                </Link>

                <Link href="/admin/leads" className="stat-card warning" style={{ textDecoration: 'none', cursor: 'pointer' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
                  <div className="stat-label">Lead Management</div>
                  <div style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    Track and convert leads
                  </div>
                </Link>

                {user?.role === 'admin' && (
                  <Link href="/admin/users" className="stat-card danger" style={{ textDecoration: 'none', cursor: 'pointer' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
                    <div className="stat-label">User Management</div>
                    <div style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      Manage admin and operators
                    </div>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* User Info Card */}
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <div className="card-header">
              <h2>👤 Your Account</h2>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div>
                  <div className="form-label">Username</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 500 }}>{user?.username}</div>
                </div>
                <div>
                  <div className="form-label">Email</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 500 }}>{user?.email}</div>
                </div>
                <div>
                  <div className="form-label">Role</div>
                  <div><span className="badge badge-primary">{user?.role}</span></div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem' }}>
                <div className="form-label">Permissions</div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {user?.permissions.map(perm => (
                    <span key={perm} className="badge badge-gray">{perm}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <div className="card-header">
              <h2>⚡ Quick Actions</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link href="/booking" className="btn btn-primary">
                  📅 Create Booking
                </Link>
                <Link href="/dashboard" className="btn btn-secondary">
                  📈 View Reports
                </Link>
                <button className="btn btn-secondary" onClick={() => window.location.reload()}>
                  🔄 Refresh Data
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
