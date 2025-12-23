'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  serviceType: string;
  preferredDate: string;
  preferredTime: string;
  duration: string;
  urgency: 'low' | 'medium' | 'high';
  communicationChannel: 'web' | 'email' | 'whatsapp';
  specialRequirements: string;
  budget: string;
  additionalNotes: string;
}

interface ValidationErrors {
  [key: string]: string;
}

interface BookingResult {
  id: string;
  intent: string;
  confidence: number;
  response: string;
  suggestedActions: string[];
  leadScore: number;
}

const SERVICES = [
  'Business Consultation',
  'Technical Support',
  'Product Demo',
  'Sales Meeting',
  'Strategy Session',
  'Training Workshop',
  'Project Review',
  'Custom Service'
];

const DURATIONS = [
  { value: '15', label: '15 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '1 hour' },
  { value: '90', label: '1.5 hours' },
  { value: '120', label: '2 hours' }
];

const BUDGET_RANGES = [
  'Under $500',
  '$500 - $1,000',
  '$1,000 - $5,000',
  '$5,000 - $10,000',
  '$10,000+',
  'To be discussed'
];

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    role: '',
    serviceType: '',
    preferredDate: '',
    preferredTime: '',
    duration: '30',
    urgency: 'medium',
    communicationChannel: 'web',
    specialRequirements: '',
    budget: '',
    additionalNotes: ''
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<BookingResult | null>(null);

  const handleInputChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when field is modified
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, [errors]);

  const validateStep1 = (): boolean => {
    const newErrors: ValidationErrors = {};
    
    if (!formData.firstName.trim() || formData.firstName.length < 2) {
      newErrors.firstName = 'Please enter a valid first name';
    }
    if (!formData.lastName.trim() || formData.lastName.length < 2) {
      newErrors.lastName = 'Please enter a valid last name';
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.match(/^[\d\s\-+()]{10,20}$/)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: ValidationErrors = {};
    
    if (!formData.serviceType) {
      newErrors.serviceType = 'Please select a service type';
    }
    if (!formData.preferredDate) {
      newErrors.preferredDate = 'Please select a preferred date';
    } else {
      const selectedDate = new Date(formData.preferredDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.preferredDate = 'Please select a future date';
      }
    }
    if (!formData.preferredTime) {
      newErrors.preferredTime = 'Please select a preferred time';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    setIsProcessing(true);

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Process through API
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (data.success) {
        setResult({
          id: data.data.id,
          intent: data.data.aiReasoning.intent,
          confidence: data.data.aiReasoning.confidence,
          response: data.data.generatedResponse,
          suggestedActions: data.data.aiReasoning.suggestedActions,
          leadScore: data.data.leadScore
        });
        setStep(4);
      } else {
        setErrors({ submit: data.error || 'Failed to process booking' });
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' });
    }

    setIsProcessing(false);
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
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
            <Link href="/booking" className="nav-link active">Book Now</Link>
            <Link href="/admin" className="nav-link">Admin</Link>
            <Link href="/dashboard" className="nav-link">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container" style={{ maxWidth: '800px' }}>
          {/* Progress Steps */}
          <div className="progress-steps">
            <div className={`step ${step >= 1 ? (step > 1 ? 'completed' : 'active') : ''}`}>
              <div className="step-number">{step > 1 ? '✓' : '1'}</div>
              <div className="step-label">Your Details</div>
            </div>
            <div className={`step ${step >= 2 ? (step > 2 ? 'completed' : 'active') : ''}`}>
              <div className="step-number">{step > 2 ? '✓' : '2'}</div>
              <div className="step-label">Preferences</div>
            </div>
            <div className={`step ${step >= 3 ? (step > 3 ? 'completed' : 'active') : ''}`}>
              <div className="step-number">{step > 3 ? '✓' : '3'}</div>
              <div className="step-label">Review</div>
            </div>
            <div className={`step ${step >= 4 ? 'active' : ''}`}>
              <div className="step-number">4</div>
              <div className="step-label">Confirmation</div>
            </div>
          </div>

          {/* Step 1: Personal Details */}
          {step === 1 && (
            <div className="card fade-in">
              <div className="card-header">
                <h2>👤 Your Details</h2>
              </div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      className={`form-input ${errors.firstName ? 'error' : ''}`}
                      value={formData.firstName}
                      onChange={handleInputChange}
                      placeholder="John"
                    />
                    {errors.firstName && <div className="error-message">{errors.firstName}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      className={`form-input ${errors.lastName ? 'error' : ''}`}
                      value={formData.lastName}
                      onChange={handleInputChange}
                      placeholder="Doe"
                    />
                    {errors.lastName && <div className="error-message">{errors.lastName}</div>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      className={`form-input ${errors.email ? 'error' : ''}`}
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                    />
                    {errors.email && <div className="error-message">{errors.email}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className={`form-input ${errors.phone ? 'error' : ''}`}
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 123-4567"
                    />
                    {errors.phone && <div className="error-message">{errors.phone}</div>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Company</label>
                    <input
                      type="text"
                      name="company"
                      className="form-input"
                      value={formData.company}
                      onChange={handleInputChange}
                      placeholder="Acme Inc."
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Your Role</label>
                    <input
                      type="text"
                      name="role"
                      className="form-input"
                      value={formData.role}
                      onChange={handleInputChange}
                      placeholder="Product Manager"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                  <button className="btn btn-primary" onClick={handleNext}>
                    Continue →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Booking Preferences */}
          {step === 2 && (
            <div className="card fade-in">
              <div className="card-header">
                <h2>📋 Booking Preferences</h2>
              </div>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label required">Service Type</label>
                  <select
                    name="serviceType"
                    className={`form-select ${errors.serviceType ? 'error' : ''}`}
                    value={formData.serviceType}
                    onChange={handleInputChange}
                  >
                    <option value="">Select a service...</option>
                    {SERVICES.map(service => (
                      <option key={service} value={service}>{service}</option>
                    ))}
                  </select>
                  {errors.serviceType && <div className="error-message">{errors.serviceType}</div>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">Preferred Date</label>
                    <input
                      type="date"
                      name="preferredDate"
                      className={`form-input ${errors.preferredDate ? 'error' : ''}`}
                      value={formData.preferredDate}
                      onChange={handleInputChange}
                      min={getTodayDate()}
                    />
                    {errors.preferredDate && <div className="error-message">{errors.preferredDate}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Preferred Time</label>
                    <input
                      type="time"
                      name="preferredTime"
                      className={`form-input ${errors.preferredTime ? 'error' : ''}`}
                      value={formData.preferredTime}
                      onChange={handleInputChange}
                    />
                    {errors.preferredTime && <div className="error-message">{errors.preferredTime}</div>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Duration</label>
                    <select
                      name="duration"
                      className="form-select"
                      value={formData.duration}
                      onChange={handleInputChange}
                    >
                      {DURATIONS.map(d => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Urgency Level</label>
                    <select
                      name="urgency"
                      className="form-select"
                      value={formData.urgency}
                      onChange={handleInputChange}
                    >
                      <option value="low">Low - Flexible timing</option>
                      <option value="medium">Medium - Standard priority</option>
                      <option value="high">High - Urgent request</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Communication Channel</label>
                    <select
                      name="communicationChannel"
                      className="form-select"
                      value={formData.communicationChannel}
                      onChange={handleInputChange}
                    >
                      <option value="web">🌐 Web Portal</option>
                      <option value="email">📧 Email</option>
                      <option value="whatsapp">💬 WhatsApp</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Budget Range</label>
                    <select
                      name="budget"
                      className="form-select"
                      value={formData.budget}
                      onChange={handleInputChange}
                    >
                      <option value="">Select budget...</option>
                      {BUDGET_RANGES.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Special Requirements</label>
                  <textarea
                    name="specialRequirements"
                    className="form-textarea"
                    value={formData.specialRequirements}
                    onChange={handleInputChange}
                    placeholder="Any specific needs, accessibility requirements, or preferences..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Notes</label>
                  <textarea
                    name="additionalNotes"
                    className="form-textarea"
                    value={formData.additionalNotes}
                    onChange={handleInputChange}
                    placeholder="Anything else you'd like us to know..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
                  <button className="btn btn-secondary" onClick={handleBack}>
                    ← Back
                  </button>
                  <button className="btn btn-primary" onClick={handleNext}>
                    Review →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="card fade-in">
              <div className="card-header">
                <h2>📝 Review Your Booking</h2>
              </div>
              <div className="card-body">
                {errors.submit && (
                  <div className="alert alert-danger">
                    {errors.submit}
                  </div>
                )}

                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  <div>
                    <h3 style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>👤 Personal Information</h3>
                    <div className="stat-card">
                      <p><strong>Name:</strong> {formData.firstName} {formData.lastName}</p>
                      <p><strong>Email:</strong> {formData.email}</p>
                      <p><strong>Phone:</strong> {formData.phone}</p>
                      {formData.company && <p><strong>Company:</strong> {formData.company}</p>}
                      {formData.role && <p><strong>Role:</strong> {formData.role}</p>}
                    </div>
                  </div>

                  <div>
                    <h3 style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>📋 Booking Details</h3>
                    <div className="stat-card success">
                      <p><strong>Service:</strong> {formData.serviceType}</p>
                      <p><strong>Date:</strong> {new Date(formData.preferredDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      <p><strong>Time:</strong> {formData.preferredTime}</p>
                      <p><strong>Duration:</strong> {DURATIONS.find(d => d.value === formData.duration)?.label}</p>
                      <p><strong>Urgency:</strong> <span className={`badge badge-${formData.urgency === 'high' ? 'danger' : formData.urgency === 'medium' ? 'warning' : 'success'}`}>{formData.urgency.toUpperCase()}</span></p>
                      <p><strong>Channel:</strong> {formData.communicationChannel.toUpperCase()}</p>
                      {formData.budget && <p><strong>Budget:</strong> {formData.budget}</p>}
                    </div>
                  </div>

                  {(formData.specialRequirements || formData.additionalNotes) && (
                    <div>
                      <h3 style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>📝 Additional Information</h3>
                      <div className="stat-card warning">
                        {formData.specialRequirements && <p><strong>Special Requirements:</strong> {formData.specialRequirements}</p>}
                        {formData.additionalNotes && <p><strong>Notes:</strong> {formData.additionalNotes}</p>}
                      </div>
                    </div>
                  )}
                </div>

                <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
                  <strong>🤖 AI Processing:</strong> Your booking will be analyzed by our AI system to understand your intent and generate a personalized response.
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
                  <button className="btn btn-secondary" onClick={handleBack} disabled={isProcessing}>
                    ← Back
                  </button>
                  <button 
                    className="btn btn-success btn-lg" 
                    onClick={handleSubmit}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <span className="spinner"></span>
                        Processing...
                      </>
                    ) : (
                      '✓ Submit Booking'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation */}
          {step === 4 && result && (
            <div className="card fade-in">
              <div className="card-header" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)' }}>
                <h2>✅ Booking Confirmed!</h2>
              </div>
              <div className="card-body">
                <div className="alert alert-success">
                  <div>
                    <strong>Success!</strong> Your booking has been received and processed by our AI assistant.
                    <br />
                    <small>Reference ID: {result.id}</small>
                  </div>
                </div>

                {/* AI Analysis Results */}
                <div style={{ marginTop: '1.5rem' }}>
                  <h3 style={{ color: 'var(--gray-700)', marginBottom: '1rem' }}>🧠 AI Analysis</h3>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-label">Detected Intent</div>
                      <div className="stat-value" style={{ fontSize: '1.25rem', textTransform: 'capitalize' }}>
                        {result.intent}
                      </div>
                    </div>
                    <div className="stat-card success">
                      <div className="stat-label">Confidence</div>
                      <div className="stat-value">{(result.confidence * 100).toFixed(1)}%</div>
                    </div>
                    <div className="stat-card warning">
                      <div className="stat-label">Lead Score</div>
                      <div className="stat-value">{result.leadScore}/100</div>
                    </div>
                  </div>
                </div>

                {/* Suggested Actions */}
                <div style={{ marginTop: '1.5rem' }}>
                  <h3 style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>📋 Recommended Actions</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {result.suggestedActions.map((action, idx) => (
                      <span key={idx} className="badge badge-primary">{action}</span>
                    ))}
                  </div>
                </div>

                {/* Generated Response */}
                <div style={{ marginTop: '1.5rem' }}>
                  <h3 style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>💬 Personalized Response</h3>
                  <div className="response-preview">
                    {result.response}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
                  <Link href="/booking" className="btn btn-primary">
                    📅 Create Another Booking
                  </Link>
                  <Link href="/dashboard" className="btn btn-secondary">
                    📊 View Dashboard
                  </Link>
                  <Link href="/" className="btn btn-secondary">
                    🏠 Back to Home
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
