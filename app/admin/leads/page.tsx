'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Lead {
  id: string;
  bookingId: string;
  score: number;
  status: string;
  source: string;
  notes: string[];
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export default function LeadsManagementPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/leads');
      const data = await response.json();
      if (data.success) {
        setLeads(data.data);
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
    setIsLoading(false);
  };

  const updateLeadStatus = async (id: string, status: string) => {
    try {
      const response = await fetch('/api/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      const data = await response.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === id ? data.data : l));
        if (selectedLead?.id === id) {
          setSelectedLead(data.data);
        }
      }
    } catch (error) {
      console.error('Error updating lead:', error);
    }
  };

  const addNote = async () => {
    if (!selectedLead || !newNote.trim()) return;
    
    try {
      const response = await fetch('/api/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedLead.id, note: newNote })
      });
      const data = await response.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === selectedLead.id ? data.data : l));
        setSelectedLead(data.data);
        setNewNote('');
      }
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  const filteredLeads = leads.filter(lead => {
    return statusFilter === 'all' || lead.status === statusFilter;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses: Record<string, string> = {
      new: 'badge-primary',
      contacted: 'badge-warning',
      qualified: 'badge-success',
      converted: 'badge-success',
      lost: 'badge-danger'
    };
    return statusClasses[status] || 'badge-gray';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--secondary)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--danger)';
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
              <h1 style={{ fontSize: '1.75rem', color: 'var(--gray-800)' }}>🎯 Lead Management</h1>
              <p style={{ color: 'var(--gray-500)' }}>Track and convert leads from bookings</p>
            </div>
            <Link href="/admin" className="btn btn-secondary">
              ← Back to Admin
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-card">
              <div className="stat-value">{leads.length}</div>
              <div className="stat-label">Total Leads</div>
            </div>
            <div className="stat-card success">
              <div className="stat-value">{leads.filter(l => l.status === 'new').length}</div>
              <div className="stat-label">New Leads</div>
            </div>
            <div className="stat-card warning">
              <div className="stat-value">{leads.filter(l => l.status === 'qualified').length}</div>
              <div className="stat-label">Qualified</div>
            </div>
            <div className="stat-card danger">
              <div className="stat-value">{leads.filter(l => l.status === 'converted').length}</div>
              <div className="stat-label">Converted</div>
            </div>
          </div>

          {/* Filters */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="converted">Converted</option>
                    <option value="lost">Lost</option>
                  </select>
                </div>
                <button className="btn btn-secondary" onClick={fetchLeads}>
                  🔄 Refresh
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selectedLead ? '1fr 400px' : '1fr', gap: '1.5rem' }}>
            {/* Leads Table */}
            <div className="card">
              <div className="card-header">
                <h2>Leads ({filteredLeads.length})</h2>
              </div>
              <div className="table-container">
                {isLoading ? (
                  <div className="ai-processing">
                    <div className="spinner" style={{ width: 40, height: 40 }}></div>
                    <div>Loading leads...</div>
                  </div>
                ) : filteredLeads.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-500)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                    <p>No leads found</p>
                    <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                      Leads are automatically created when bookings are submitted
                    </p>
                  </div>
                ) : (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Lead ID</th>
                        <th>Score</th>
                        <th>Status</th>
                        <th>Source</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLeads.map(lead => (
                        <tr key={lead.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedLead(lead)}>
                          <td>
                            <div style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{lead.id}</div>
                          </td>
                          <td>
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.5rem' 
                            }}>
                              <div style={{
                                width: 60,
                                height: 8,
                                background: 'var(--gray-200)',
                                borderRadius: 4,
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: `${lead.score}%`,
                                  height: '100%',
                                  background: getScoreColor(lead.score),
                                  transition: 'width 0.3s'
                                }} />
                              </div>
                              <span style={{ fontWeight: 600 }}>{lead.score}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadge(lead.status)}`}>
                              {lead.status}
                            </span>
                          </td>
                          <td>
                            <span className={`channel-icon ${lead.source}`}>
                              {lead.source === 'web' ? '🌐' : lead.source === 'email' ? '📧' : '💬'}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.875rem' }}>
                              {new Date(lead.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td>
                            <button 
                              className="btn btn-sm btn-secondary"
                              onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }}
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

            {/* Lead Details Sidebar */}
            {selectedLead && (
              <div className="card fade-in">
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2>Lead Details</h2>
                  <button 
                    onClick={() => setSelectedLead(null)} 
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--gray-400)' }}
                  >
                    ×
                  </button>
                </div>
                <div className="card-body">
                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">Lead ID</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{selectedLead.id}</div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">Booking Reference</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{selectedLead.bookingId}</div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">Lead Score</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        flex: 1,
                        height: 12,
                        background: 'var(--gray-200)',
                        borderRadius: 6,
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${selectedLead.score}%`,
                          height: '100%',
                          background: getScoreColor(selectedLead.score),
                          transition: 'width 0.3s'
                        }} />
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '1.25rem', color: getScoreColor(selectedLead.score) }}>
                        {selectedLead.score}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <div className="form-label">Update Status</div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {['new', 'contacted', 'qualified', 'converted', 'lost'].map(status => (
                        <button
                          key={status}
                          className={`btn btn-sm ${selectedLead.status === status ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => updateLeadStatus(selectedLead.id, status)}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-label">Add Note</div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Enter a note..."
                        onKeyPress={(e) => e.key === 'Enter' && addNote()}
                      />
                      <button className="btn btn-primary btn-sm" onClick={addNote}>
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="form-label">Notes ({selectedLead.notes.length})</div>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {selectedLead.notes.length === 0 ? (
                        <div style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>No notes yet</div>
                      ) : (
                        selectedLead.notes.map((note, idx) => (
                          <div key={idx} style={{ 
                            padding: '0.5rem',
                            background: 'var(--gray-50)',
                            borderRadius: 'var(--radius)',
                            marginBottom: '0.5rem',
                            fontSize: '0.875rem'
                          }}>
                            {note}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-200)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                      <span>Created: {new Date(selectedLead.createdAt).toLocaleString()}</span>
                      <span>Updated: {new Date(selectedLead.updatedAt).toLocaleString()}</span>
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
