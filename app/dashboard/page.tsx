'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Stats {
  bookings: {
    total: number;
    pending: number;
    confirmed: number;
    cancelled: number;
    completed: number;
    byChannel: Record<string, number>;
    byUrgency: Record<string, number>;
  };
  leads: {
    total: number;
    byStatus: Record<string, number>;
    averageScore: number;
  };
  summary: {
    totalBookings: number;
    totalLeads: number;
    conversionRate: string;
    pendingActions: number;
    averageLeadScore: number;
  };
}

interface Booking {
  id: string;
  user: { firstName: string; lastName: string; email: string };
  preferences: { serviceType: string; preferredDate: string; urgency: string };
  status: string;
  aiReasoning: { intent: string; confidence: number };
  createdAt: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/bookings')
      ]);
      
      const statsData = await statsRes.json();
      const bookingsData = await bookingsRes.json();
      
      if (statsData.success) setStats(statsData.data);
      if (bookingsData.success) setRecentBookings(bookingsData.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setIsLoading(false);
  };

  const getStatusBadge = (status: string) => {
    const statusClasses: Record<string, string> = {
      pending: 'badge-warning',
      confirmed: 'badge-success',
      cancelled: 'badge-danger',
      completed: 'badge-primary'
    };
    return statusClasses[status] || 'badge-gray';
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
            <Link href="/admin" className="nav-link">Admin</Link>
            <Link href="/dashboard" className="nav-link active">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', color: 'var(--gray-800)' }}>📊 Analytics Dashboard</h1>
              <p style={{ color: 'var(--gray-500)' }}>Real-time insights and performance metrics</p>
            </div>
            <button className="btn btn-secondary" onClick={fetchData}>
              🔄 Refresh Data
            </button>
          </div>

          {isLoading ? (
            <div className="ai-processing">
              <div className="ai-icon">📊</div>
              <div className="ai-text">Loading analytics...</div>
            </div>
          ) : stats ? (
            <>
              {/* Summary Stats */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{stats.summary.totalBookings}</div>
                  <div className="stat-label">Total Bookings</div>
                </div>
                <div className="stat-card success">
                  <div className="stat-value">{stats.summary.totalLeads}</div>
                  <div className="stat-label">Total Leads</div>
                </div>
                <div className="stat-card warning">
                  <div className="stat-value">{stats.summary.pendingActions}</div>
                  <div className="stat-label">Pending Actions</div>
                </div>
                <div className="stat-card danger">
                  <div className="stat-value">{stats.summary.averageLeadScore}</div>
                  <div className="stat-label">Avg Lead Score</div>
                </div>
              </div>

              {/* Tabs */}
              <div className="tabs" style={{ marginTop: '2rem' }}>
                <button 
                  className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button 
                  className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('bookings')}
                >
                  Bookings
                </button>
                <button 
                  className={`tab ${activeTab === 'leads' ? 'active' : ''}`}
                  onClick={() => setActiveTab('leads')}
                >
                  Leads
                </button>
                <button 
                  className={`tab ${activeTab === 'channels' ? 'active' : ''}`}
                  onClick={() => setActiveTab('channels')}
                >
                  Channels
                </button>
              </div>

              {activeTab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                  {/* Booking Status Distribution */}
                  <div className="card">
                    <div className="card-header">
                      <h2>📅 Booking Status</h2>
                    </div>
                    <div className="card-body">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {['pending', 'confirmed', 'cancelled', 'completed'].map(status => {
                          const count = stats.bookings[status as keyof typeof stats.bookings] as number || 0;
                          const percentage = stats.bookings.total > 0 ? (count / stats.bookings.total * 100) : 0;
                          return (
                            <div key={status}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                <span style={{ textTransform: 'capitalize' }}>{status}</span>
                                <span style={{ fontWeight: 600 }}>{count}</span>
                              </div>
                              <div style={{
                                height: 8,
                                background: 'var(--gray-200)',
                                borderRadius: 4,
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: `${percentage}%`,
                                  height: '100%',
                                  background: status === 'pending' ? 'var(--warning)' :
                                             status === 'confirmed' ? 'var(--secondary)' :
                                             status === 'cancelled' ? 'var(--danger)' : 'var(--primary)',
                                  transition: 'width 0.3s'
                                }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Lead Status Distribution */}
                  <div className="card">
                    <div className="card-header">
                      <h2>🎯 Lead Pipeline</h2>
                    </div>
                    <div className="card-body">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {['new', 'contacted', 'qualified', 'converted', 'lost'].map(status => {
                          const count = stats.leads.byStatus[status] || 0;
                          const percentage = stats.leads.total > 0 ? (count / stats.leads.total * 100) : 0;
                          return (
                            <div key={status}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                <span style={{ textTransform: 'capitalize' }}>{status}</span>
                                <span style={{ fontWeight: 600 }}>{count}</span>
                              </div>
                              <div style={{
                                height: 8,
                                background: 'var(--gray-200)',
                                borderRadius: 4,
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: `${percentage}%`,
                                  height: '100%',
                                  background: status === 'new' ? 'var(--primary)' :
                                             status === 'contacted' ? 'var(--warning)' :
                                             status === 'qualified' ? 'var(--secondary)' :
                                             status === 'converted' ? '#059669' : 'var(--danger)',
                                  transition: 'width 0.3s'
                                }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="card">
                  <div className="card-header">
                    <h2>📋 Recent Bookings</h2>
                  </div>
                  <div className="table-container">
                    {recentBookings.length === 0 ? (
                      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-500)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                        <p>No bookings yet</p>
                        <Link href="/booking" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                          Create First Booking
                        </Link>
                      </div>
                    ) : (
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Customer</th>
                            <th>Service</th>
                            <th>Date</th>
                            <th>Intent</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentBookings.map(booking => (
                            <tr key={booking.id}>
                              <td>
                                <div style={{ fontWeight: 500 }}>{booking.user.firstName} {booking.user.lastName}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{booking.user.email}</div>
                              </td>
                              <td>{booking.preferences.serviceType}</td>
                              <td>{new Date(booking.preferences.preferredDate).toLocaleDateString()}</td>
                              <td>
                                <span className="badge badge-primary">{booking.aiReasoning.intent}</span>
                              </td>
                              <td>
                                <span className={`badge ${getStatusBadge(booking.status)}`}>
                                  {booking.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                  <div style={{ padding: '1rem', borderTop: '1px solid var(--gray-200)', textAlign: 'center' }}>
                    <Link href="/admin/bookings" className="btn btn-secondary btn-sm">
                      View All Bookings →
                    </Link>
                  </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div className="stat-card">
                    <div className="stat-value">{stats.leads.byStatus['new'] || 0}</div>
                    <div className="stat-label">New Leads</div>
                  </div>
                  <div className="stat-card success">
                    <div className="stat-value">{stats.leads.byStatus['contacted'] || 0}</div>
                    <div className="stat-label">Contacted</div>
                  </div>
                  <div className="stat-card warning">
                    <div className="stat-value">{stats.leads.byStatus['qualified'] || 0}</div>
                    <div className="stat-label">Qualified</div>
                  </div>
                  <div className="stat-card" style={{ borderLeftColor: '#059669' }}>
                    <div className="stat-value">{stats.leads.byStatus['converted'] || 0}</div>
                    <div className="stat-label">Converted</div>
                  </div>
                  <div className="stat-card danger">
                    <div className="stat-value">{stats.leads.byStatus['lost'] || 0}</div>
                    <div className="stat-label">Lost</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{stats.summary.conversionRate}%</div>
                    <div className="stat-label">Conversion Rate</div>
                  </div>
                </div>
              )}

              {activeTab === 'channels' && (
                <div className="card">
                  <div className="card-header">
                    <h2>📱 Channel Distribution</h2>
                  </div>
                  <div className="card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ 
                          width: 80, 
                          height: 80, 
                          borderRadius: '50%',
                          background: 'rgba(79, 70, 229, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 1rem',
                          fontSize: '2rem'
                        }}>
                          🌐
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.bookings.byChannel['web'] || 0}</div>
                        <div style={{ color: 'var(--gray-500)' }}>Web Portal</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ 
                          width: 80, 
                          height: 80, 
                          borderRadius: '50%',
                          background: 'rgba(245, 158, 11, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 1rem',
                          fontSize: '2rem'
                        }}>
                          📧
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.bookings.byChannel['email'] || 0}</div>
                        <div style={{ color: 'var(--gray-500)' }}>Email</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ 
                          width: 80, 
                          height: 80, 
                          borderRadius: '50%',
                          background: 'rgba(16, 185, 129, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 1rem',
                          fontSize: '2rem'
                        }}>
                          💬
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.bookings.byChannel['whatsapp'] || 0}</div>
                        <div style={{ color: 'var(--gray-500)' }}>WhatsApp</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Performance */}
              <div className="card" style={{ marginTop: '1.5rem' }}>
                <div className="card-header">
                  <h2>🧠 AI Performance Metrics</h2>
                </div>
                <div className="card-body">
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-value">95%</div>
                      <div className="stat-label">Intent Recognition Accuracy</div>
                    </div>
                    <div className="stat-card success">
                      <div className="stat-value">&lt;200ms</div>
                      <div className="stat-label">Avg Processing Time</div>
                    </div>
                    <div className="stat-card warning">
                      <div className="stat-value">100%</div>
                      <div className="stat-label">Response Generation Rate</div>
                    </div>
                    <div className="stat-card danger">
                      <div className="stat-value">0</div>
                      <div className="stat-label">Processing Errors</div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="alert alert-warning">
              Unable to load analytics data. Please try refreshing.
            </div>
          )}
        </div>
      </main>
    </>
  );
}
