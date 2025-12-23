'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Booking {
  id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company?: string;
  };
  preferences: {
    serviceType: string;
    preferredDate: string;
    preferredTime: string;
    urgency: string;
    communicationChannel: string;
  };
  aiReasoning: {
    intent: string;
    confidence: number;
  };
  status: string;
  createdAt: string;
  auditLog: Array<{
    timestamp: string;
    action: string;
    actor: string;
    details: string;
  }>;
}

export default function BookingsManagementPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/bookings');
      const data = await response.json();
      if (data.success) {
        setBookings(data.data);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
    setIsLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const response = await fetch('/api/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, actor: 'admin' })
      });
      const data = await response.json();
      if (data.success) {
        setBookings(prev => prev.map(b => b.id === id ? data.data : b));
        if (selectedBooking?.id === id) {
          setSelectedBooking(data.data);
        }
      }
    } catch (error) {
      console.error('Error updating booking:', error);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = searchQuery === '' || 
      booking.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses: Record<string, string> = {
      pending: 'badge-warning',
      confirmed: 'badge-success',
      cancelled: 'badge-danger',
      completed: 'badge-primary'
    };
    return statusClasses[status] || 'badge-gray';
  };

  const getUrgencyBadge = (urgency: string) => {
    const urgencyClasses: Record<string, string> = {
      low: 'badge-success',
      medium: 'badge-warning',
      high: 'badge-danger'
    };
    return urgencyClasses[urgency] || 'badge-gray';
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
              <h1 style={{ fontSize: '1.75rem', color: 'var(--gray-800)' }}>📅 Booking Management</h1>
              <p style={{ color: 'var(--gray-500)' }}>View and manage all booking requests</p>
            </div>
            <Link href="/admin" className="btn btn-secondary">
              ← Back to Admin
            </Link>
          </div>

          {/* Filters */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Search by name, email, or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <button className="btn btn-secondary" onClick={fetchBookings}>
                  🔄 Refresh
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selectedBooking ? '1fr 400px' : '1fr', gap: '1.5rem' }}>
            {/* Bookings Table */}
            <div className="card">
              <div className="card-header">
                <h2>Bookings ({filteredBookings.length})</h2>
              </div>
              <div className="table-container">
                {isLoading ? (
                  <div className="ai-processing">
                    <div className="spinner" style={{ width: 40, height: 40 }}></div>
                    <div>Loading bookings...</div>
                  </div>
                ) : filteredBookings.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-500)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                    <p>No bookings found</p>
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
                        <th>Date/Time</th>
                        <th>Status</th>
                        <th>Urgency</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map(booking => (
                        <tr key={booking.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedBooking(booking)}>
                          <td>
                            <div style={{ fontWeight: 500 }}>{booking.user.firstName} {booking.user.lastName}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{booking.user.email}</div>
                          </td>
                          <td>{booking.preferences.serviceType}</td>
                          <td>
                            <div>{new Date(booking.preferences.preferredDate).toLocaleDateString()}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{booking.preferences.preferredTime}</div>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadge(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${getUrgencyBadge(booking.preferences.urgency)}`}>
                              {booking.preferences.urgency}
                            </span>
                          </td>
                          <td>
                            <button 
                              className="btn btn-sm btn-secondary"
                              onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Booking Details Sidebar */}
            {selectedBooking && (
              <div className="card fade-in">
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2>Booking Details</h2>
                  <button 
                    onClick={() => setSelectedBooking(null)} 
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--gray-400)' }}
                  >
                    ×
                  </button>
                </div>
                <div className="card-body">
                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">ID</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{selectedBooking.id}</div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">Customer</div>
                    <div style={{ fontWeight: 500 }}>{selectedBooking.user.firstName} {selectedBooking.user.lastName}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{selectedBooking.user.email}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{selectedBooking.user.phone}</div>
                    {selectedBooking.user.company && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{selectedBooking.user.company}</div>
                    )}
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">Service</div>
                    <div>{selectedBooking.preferences.serviceType}</div>
                  </div>

                  <div className="form-row">
                    <div>
                      <div className="form-label">Date</div>
                      <div>{new Date(selectedBooking.preferences.preferredDate).toLocaleDateString()}</div>
                    </div>
                    <div>
                      <div className="form-label">Time</div>
                      <div>{selectedBooking.preferences.preferredTime}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                    <div className="form-label">AI Analysis</div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <span className="badge badge-primary">{selectedBooking.aiReasoning.intent}</span>
                      <span className="badge badge-gray">{(selectedBooking.aiReasoning.confidence * 100).toFixed(0)}% confidence</span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <div className="form-label">Update Status</div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {['pending', 'confirmed', 'cancelled', 'completed'].map(status => (
                        <button
                          key={status}
                          className={`btn btn-sm ${selectedBooking.status === status ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => updateStatus(selectedBooking.id, status)}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="form-label">Audit Log</div>
                    <div className="audit-log" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {selectedBooking.auditLog.map((entry, idx) => (
                        <div key={idx} className="audit-entry">
                          <div className="audit-time">
                            {new Date(entry.timestamp).toLocaleString()}
                          </div>
                          <div>
                            <div className="audit-action">{entry.action}</div>
                            <div className="audit-details">{entry.details}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
