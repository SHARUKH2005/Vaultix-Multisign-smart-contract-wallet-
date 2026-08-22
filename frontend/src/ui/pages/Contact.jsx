import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle } from 'lucide-react';
import './Contact.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Feedback',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill out all required fields.');
      return;
    }
    setLoading(true);

    // Simulate sending email/message to support team
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: 'Feedback',
        message: ''
      });
    }, 1500);
  };

  return (
    <div className="contact-page-container">
      <div className="contact-card-wrapper">
        <div className="contact-header">
          <div className="contact-icon-circle">
            <Mail size={24} className="icon-red" />
          </div>
          <h2 className="contact-title">Contact Us</h2>
          <p className="contact-subtitle">
            Have questions, feedback, or need help with your Mind Zen Wallet? Send us a message and our team will get back to you.
          </p>
        </div>

        {submitted ? (
          <div className="contact-success-state">
            <CheckCircle size={48} className="success-icon" />
            <h3>Message Sent Successfully!</h3>
            <p>Thank you for reaching out. We will review your inquiry and respond within 24 hours.</p>
            <button 
              className="send-another-btn"
              onClick={() => setSubmitted(false)}
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label htmlFor="name">Name <span className="required">*</span></label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your Name"
                className="contact-form-input"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address <span className="required">*</span></label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                className="contact-form-input"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <select
                id="subject"
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                className="contact-form-select"
              >
                <option value="Feedback">General Feedback</option>
                <option value="Support">Technical Support</option>
                <option value="Security">Security Inquiry</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="message">Message <span className="required">*</span></label>
              <textarea
                id="message"
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can we help you?"
                className="contact-form-textarea"
                rows="5"
                required
              ></textarea>
            </div>

            <button 
              type="submit" 
              className={`contact-submit-button ${loading ? 'submitting' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <span>Sending Message...</span>
              ) : (
                <>
                  <Send size={16} />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
