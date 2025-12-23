'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [activeDemo, setActiveDemo] = useState<'booking' | 'admin' | null>(null);

  return (
    <>
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">
            <div className="logo-icon">🤖</div>
            <h1>SmartBook AI</h1>
          </Link>
          <nav className="nav-links">
            <Link href="/" className="nav-link active">Home</Link>
            <Link href="/booking" className="nav-link">Book Now</Link>
            <Link href="/admin" className="nav-link">Admin</Link>
            <Link href="/dashboard" className="nav-link">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {/* Hero Section */}
          <section className="hero">
            <h1>🚀 AI-Powered Smart Booking System</h1>
            <p>
              Experience the future of booking management with our intelligent assistant.
              Automated intent understanding, personalized responses, and seamless multi-channel communication.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/booking" className="btn btn-primary btn-lg">
                📅 Start Booking
              </Link>
              <Link href="/admin" className="btn btn-secondary btn-lg">
                ⚙️ Admin Portal
              </Link>
            </div>
          </section>

          {/* Feature Grid */}
          <section className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">🧠</div>
              <h3>AI Intent Recognition</h3>
              <p>
                Advanced reasoning layer analyzes user requests to understand intent
                with high confidence, ensuring accurate handling of every inquiry.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✨</div>
              <h3>Personalized Responses</h3>
              <p>
                Generate polite, contextual responses based on user preferences,
                service type, and urgency level for optimal engagement.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Full Auditability</h3>
              <p>
                Complete tracking of all user interactions, AI decisions, and
                system actions with timestamped audit logs.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3>Real-Time Confirmations</h3>
              <p>
                Instant feedback and confirmation messages delivered through
                your preferred communication channel.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Role-Based Access</h3>
              <p>
                Secure admin and operator roles with granular permissions
                for managing bookings, leads, and system settings.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Multi-Channel Support</h3>
              <p>
                Seamless communication via Web, Email, and WhatsApp channels
                with consistent experience across all platforms.
              </p>
            </div>
          </section>

          {/* System Architecture */}
          <section className="card" style={{ marginTop: '2rem' }}>
            <div className="card-header">
              <h2>🏗️ System Architecture</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div className="stat-card">
                  <div className="stat-label">Input Layer</div>
                  <div className="stat-value" style={{ fontSize: '1rem', marginTop: '0.5rem' }}>
                    Structured Forms • Validation • Normalization
                  </div>
                </div>
                <div className="stat-card success">
                  <div className="stat-label">AI Reasoning</div>
                  <div className="stat-value" style={{ fontSize: '1rem', marginTop: '0.5rem' }}>
                    Intent Detection • Entity Extraction • Confidence Scoring
                  </div>
                </div>
                <div className="stat-card warning">
                  <div className="stat-label">Action Layer</div>
                  <div className="stat-value" style={{ fontSize: '1rem', marginTop: '0.5rem' }}>
                    Response Generation • Lead Scoring • Routing
                  </div>
                </div>
                <div className="stat-card danger">
                  <div className="stat-label">Storage Layer</div>
                  <div className="stat-value" style={{ fontSize: '1rem', marginTop: '0.5rem' }}>
                    Records • Audit Logs • Analytics
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Stats Demo */}
          <section className="card" style={{ marginTop: '2rem' }}>
            <div className="card-header">
              <h2>📈 Platform Capabilities</h2>
            </div>
            <div className="card-body">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">95%</div>
                  <div className="stat-label">Intent Accuracy</div>
                </div>
                <div className="stat-card success">
                  <div className="stat-value">&lt;500ms</div>
                  <div className="stat-label">Response Time</div>
                </div>
                <div className="stat-card warning">
                  <div className="stat-value">3</div>
                  <div className="stat-label">Channels Supported</div>
                </div>
                <div className="stat-card danger">
                  <div className="stat-value">100%</div>
                  <div className="stat-label">Audit Coverage</div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section style={{ textAlign: 'center', padding: '3rem 0' }}>
            <h2 style={{ marginBottom: '1rem' }}>Ready to Get Started?</h2>
            <p style={{ color: 'var(--gray-600)', marginBottom: '1.5rem' }}>
              Experience intelligent booking automation with our AI-powered system
            </p>
            <Link href="/booking" className="btn btn-success btn-lg">
              🎯 Create Your First Booking
            </Link>
          </section>
        </div>
      </main>

      <footer style={{ background: 'var(--gray-800)', color: 'var(--gray-300)', padding: '2rem 0', marginTop: '2rem' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p>SmartBook AI - Intelligent Booking & Preference Management System</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', opacity: 0.7 }}>
            Powered by AI • Multi-Channel • Enterprise Ready
          </p>
        </div>
      </footer>
    </>
  );
}
