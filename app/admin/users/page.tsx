'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  lastLogin?: string;
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth');
      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
    setIsLoading(false);
  };

  const getRoleBadge = (role: string) => {
    const roleClasses: Record<string, string> = {
      admin: 'badge-danger',
      operator: 'badge-primary',
      viewer: 'badge-gray'
    };
    return roleClasses[role] || 'badge-gray';
  };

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
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', color: 'var(--gray-800)' }}>👥 User Management</h1>
              <p style={{ color: 'var(--gray-500)' }}>Manage admin and operator accounts</p>
            </div>
            <Link href="/admin" className="btn btn-secondary">
              ← Back to Admin
            </Link>
          </div>

          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>System Users ({users.length})</h2>
              <button className="btn btn-secondary btn-sm" onClick={fetchUsers}>
                🔄 Refresh
              </button>
            </div>
            <div className="table-container">
              {isLoading ? (
                <div className="ai-processing">
                  <div className="spinner" style={{ width: 40, height: 40 }}></div>
                  <div>Loading users...</div>
                </div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{user.username}</div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`badge ${getRoleBadge(user.role)}`}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          {user.lastLogin ? (
                            new Date(user.lastLogin).toLocaleString()
                          ) : (
                            <span style={{ color: 'var(--gray-400)' }}>Never</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-secondary" disabled>
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Role Permissions */}
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <div className="card-header">
              <h2>🔐 Role Permissions</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <div className="stat-card danger">
                  <h3 style={{ marginBottom: '0.75rem' }}>
                    <span className="badge badge-danger">Admin</span>
                  </h3>
                  <ul style={{ listStyle: 'none', fontSize: '0.875rem', lineHeight: 1.8 }}>
                    <li>✅ View all bookings and leads</li>
                    <li>✅ Update booking statuses</li>
                    <li>✅ Manage leads and notes</li>
                    <li>✅ View analytics dashboard</li>
                    <li>✅ Manage user accounts</li>
                    <li>✅ System configuration</li>
                  </ul>
                </div>

                <div className="stat-card">
                  <h3 style={{ marginBottom: '0.75rem' }}>
                    <span className="badge badge-primary">Operator</span>
                  </h3>
                  <ul style={{ listStyle: 'none', fontSize: '0.875rem', lineHeight: 1.8 }}>
                    <li>✅ View all bookings and leads</li>
                    <li>✅ Update booking statuses</li>
                    <li>✅ Manage leads and notes</li>
                    <li>✅ View analytics dashboard</li>
                    <li>❌ Manage user accounts</li>
                    <li>❌ System configuration</li>
                  </ul>
                </div>

                <div className="stat-card success">
                  <h3 style={{ marginBottom: '0.75rem' }}>
                    <span className="badge badge-gray">Viewer</span>
                  </h3>
                  <ul style={{ listStyle: 'none', fontSize: '0.875rem', lineHeight: 1.8 }}>
                    <li>✅ View all bookings and leads</li>
                    <li>❌ Update booking statuses</li>
                    <li>❌ Manage leads and notes</li>
                    <li>✅ View analytics dashboard</li>
                    <li>❌ Manage user accounts</li>
                    <li>❌ System configuration</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
            <strong>Note:</strong> User management features (create, edit, delete) are available in the full enterprise version. Contact support for more information.
          </div>
        </div>
      </main>
    </>
  );
}
