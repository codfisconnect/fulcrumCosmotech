import React, { useState } from 'react';
import { REAL_ACADEMY_COURSES } from '../data/realData';
import { GraduationCap, Calendar, Clock, Award, CheckCircle, Send, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured, localAuthStore } from '../lib/supabase';
import { apiFetch } from '../lib/api';

export const AcademyPage = () => {
  const { user } = useAuth();
  const [activeCourseModal, setActiveCourseModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
    qualification: 'MBBS / MD Dermatology',
    city: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // POST application to Spring Boot backend
      try {
        await apiFetch('/api/academy/apply', {
          method: 'POST',
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            qualification: formData.qualification,
            courseTitle: activeCourseModal.title,
            city: formData.city
          })
        });
      } catch (err) {
        console.error("Backend application submission failed:", err);
      }

      if (isSupabaseConfigured) {
        await supabase.from('academy_applications').insert([
          {
            user_id: user?.id || null,
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            qualification: formData.qualification,
            course_title: activeCourseModal.title,
            city: formData.city
          }
        ]);
      }

      localAuthStore.saveApplication({
        user_id: user?.id || null,
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        qualification: formData.qualification,
        course_title: activeCourseModal.title,
        city: formData.city
      });

      confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: '#F8FAFC' }}>
      <div className="container">
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '3rem' }}>
          <span className="text-eyebrow">FAAAST ACADEMY</span>
          <h1 className="heading-lg">Hands-On Clinical Aesthetic Training</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Empowering doctors and aesthetic specialists with hands-on clinical mastery, live patient sessions, and recognized certifications.
          </p>
        </div>

        {/* Course Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem'
        }} className="academy-grid">
          {REAL_ACADEMY_COURSES.map((course) => (
            <div key={course.id} className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span className="badge-pro">{course.level}</span>
                <span style={{ fontSize: '0.8rem', color: '#F36F21', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Clock size={14} /> {course.duration}
                </span>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.75rem' }}>
                {course.title}
              </h3>

              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                {course.description}
              </p>

              <div style={{ backgroundColor: '#F0F6FF', padding: '0.85rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.8rem' }}>
                <div style={{ fontWeight: 700, color: '#0B4DA2', marginBottom: '0.25rem' }}>
                  Eligibility: {course.eligibility}
                </div>
                <div style={{ color: '#F36F21', fontWeight: 700 }}>
                  Next Batch: {course.nextBatch}
                </div>
              </div>

              <div style={{ marginTop: 'auto' }}>
                <button
                  onClick={() => {
                    setActiveCourseModal(course);
                    setSubmitted(false);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                >
                  <GraduationCap size={16} /> Apply / Enquire Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Application Modal */}
        {activeCourseModal && (
          <div className="modal-overlay" onClick={() => setActiveCourseModal(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '540px' }}>
              <button onClick={() => setActiveCourseModal(null)} style={{ position: 'absolute', right: '1.25rem', top: '1.25rem', color: '#64748B' }}>
                <X size={22} />
              </button>

              {submitted ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#DCFCE7', color: '#166534', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                    <CheckCircle size={36} />
                  </div>
                  <h3 className="heading-md">Application Submitted!</h3>
                  <p style={{ fontSize: '0.9rem', color: '#64748B', margin: '0.5rem 0 1.5rem 0' }}>
                    Thank you, <strong>{formData.fullName}</strong>. Our FAAAST Academy admissions director will contact you shortly regarding seats for <strong>{activeCourseModal.title}</strong>.
                  </p>
                  <button onClick={() => setActiveCourseModal(null)} className="btn btn-primary">Close Window</button>
                </div>
              ) : (
                <>
                  <h3 className="heading-md" style={{ color: '#0B4DA2', marginBottom: '0.25rem' }}>Apply for Academy Training</h3>
                  <p style={{ fontSize: '0.85rem', color: '#F36F21', fontWeight: 700, marginBottom: '1.25rem' }}>{activeCourseModal.title}</p>

                  <form onSubmit={handleApply}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input type="text" name="fullName" required placeholder="Dr. Ananya Sharma" value={formData.fullName} onChange={handleChange} className="form-input" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Phone *</label>
                        <input type="tel" name="phone" required placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} className="form-input" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email *</label>
                        <input type="email" name="email" required placeholder="doctor@clinic.com" value={formData.email} onChange={handleChange} className="form-input" />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Highest Qualification *</label>
                      <select name="qualification" value={formData.qualification} onChange={handleChange} className="form-select">
                        <option value="MBBS / MD Dermatology">MBBS / MD Dermatology</option>
                        <option value="BDS / MDS">BDS / MDS (Dental Surgeon)</option>
                        <option value="BAMS / BHMS">BAMS / BHMS (AYUSH Practitioner)</option>
                        <option value="Certified Cosmetologist">Certified Cosmetologist / Technician</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input type="text" name="city" required placeholder="Bengaluru" value={formData.city} onChange={handleChange} className="form-input" />
                    </div>

                    <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                      {submitting ? 'Submitting...' : 'Submit Training Application'} <Send size={16} />
                    </button>
                  </form>
                </>
              )}

            </div>
          </div>
        )}

      </div>
      <style>{`
        @media (max-width: 992px) {
          .academy-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .academy-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
