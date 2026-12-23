import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, FileCheck2, Clock3, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { ProductsPage } from './ProductsPage';

const PARTNER_AGREEMENT_VERSION = 'FC-CHANNEL-PARTNER-ACK-2026-12-1';

const fieldStyle = {
  width: '100%', padding: '0.85rem 1rem', border: '1px solid #CBD5E1',
  borderRadius: 10, fontSize: '0.95rem', color: '#0F172A', background: '#FFFFFF',
};

const AccessProgramsPageInner = ({ mode = 'doctor', openAuthModal, openSkincareDetail }) => {
  const { user, refreshProfile } = useAuth();
  const isPartner = mode === 'partner';
  const [loading, setLoading] = useState(Boolean(user));
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [documentFile, setDocumentFile] = useState(null);
  const [documentType, setDocumentType] = useState('MEDICAL_LICENSE');
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [error, setError] = useState('');
  const [account, setAccount] = useState(null);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [acceptingAgreement, setAcceptingAgreement] = useState(false);
  const [form, setForm] = useState({
    licenseNumber: '', clinicName: '', businessName: '', contactName: '',
    phone: user?.phone || '', email: user?.email || '', address: '', city: '', state: '', message: '',
  });

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const load = async () => {
      try {
        const data = await apiFetch(isPartner ? '/api/channel-partners/me' : '/api/doctor-verification/me');
        setAccount(data);
        if (!isPartner && data?.status === 'APPROVED') {
          await refreshProfile?.();
        }
        if (!isPartner && data?.status && data.status !== 'NOT_SUBMITTED') {
          setForm((current) => ({ ...current, licenseNumber: data.licenseNumber || '', clinicName: data.clinicName || '' }));
        }
      } catch (e) {
        setError(e.message || 'Unable to load your application status.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id, isPartner]);

  const acceptPartnerAcknowledgment = async (event) => {
    event.preventDefault();
    if (!agreementChecked) {
      setError('Please confirm that you have read the partner program acknowledgment.');
      return;
    }
    setAcceptingAgreement(true);
    setError('');
    try {
      const agreement = await apiFetch('/api/channel-partners/me/agreement', {
        method: 'POST',
        body: JSON.stringify({ agreementVersion: PARTNER_AGREEMENT_VERSION }),
      });
      setAccount((current) => ({
        ...current,
        partner: {
          ...current?.partner,
          agreements: [agreement, ...(current?.partner?.agreements || []).filter((item) => item.agreementVersion !== PARTNER_AGREEMENT_VERSION)],
        },
      }));
      setNotice('Partner program acknowledgment recorded.');
    } catch (e) {
      setError(e.message || 'Unable to record the acknowledgment.');
    } finally {
      setAcceptingAgreement(false);
    }
  };

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const uploadDocument = async (event) => {
    event.preventDefault();
    if (!documentFile) { setError('Choose a PDF, JPEG, or PNG document first.'); return; }
    setUploadingDocument(true); setError(''); setNotice('');
    try {
      const body = new FormData();
      body.append('document', documentFile);
      body.append('documentType', documentType);
      const result = await apiFetch('/api/doctor-verification/documents', { method: 'POST', body });
      setAccount((current) => ({ ...(current || {}), documents: [...(current?.documents || []), result] }));
      setDocumentFile(null);
      setNotice('Your document was uploaded securely.');
    } catch (e) {
      setError(e.message || 'Unable to upload the document.');
    } finally {
      setUploadingDocument(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!user) { openAuthModal?.(); return; }
    setSubmitting(true); setError(''); setNotice('');
    try {
      const endpoint = isPartner ? '/api/channel-partners/apply' : '/api/doctor-verification';
      const payload = isPartner
        ? {
            businessName: form.businessName, contactName: form.contactName, phone: form.phone,
            email: form.email, address: form.address, city: form.city, state: form.state, message: form.message,
          }
        : { licenseNumber: form.licenseNumber, clinicName: form.clinicName };
      const result = await apiFetch(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      if (isPartner) setAccount((current) => ({ ...(current || {}), application: result }));
      else setAccount(result);
      setNotice('Your request has been submitted. Our team will review it and update your account status.');
    } catch (e) {
      setError(e.message || 'Unable to submit your request.');
    } finally {
      setSubmitting(false);
    }
  };

  const status = isPartner ? account?.application?.status || account?.partner?.status : account?.status;
  const statusText = status ? status.replaceAll('_', ' ') : 'NOT SUBMITTED';

  return (
    <main style={{ background: '#F8FAFC', minHeight: '65vh', padding: '4rem 1rem 5rem' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, margin: '0 auto 1rem', display: 'grid', placeItems: 'center', background: '#EAF2FF', color: '#0B4DA2' }}>
            {isPartner ? <Users size={30} /> : <ShieldCheck size={30} />}
          </div>
          <span style={{ color: '#F36F21', fontWeight: 800, fontSize: 12, letterSpacing: '0.12em' }}>
            {isPartner ? 'FULCRUM CHANNEL PARTNER PROGRAM' : 'PROFESSIONAL ACCESS'}
          </span>
          <h1 style={{ color: '#0A192F', fontSize: 'clamp(2rem, 5vw, 2.8rem)', margin: '0.6rem 0', fontWeight: 800 }}>
            {isPartner ? 'Become a Channel Partner' : 'Professional Skincare Access'}
          </h1>
          <p style={{ color: '#64748B', lineHeight: 1.7, maxWidth: 650, margin: '0 auto' }}>
            {isPartner
              ? 'Apply to represent Fulcrum Cosmotech in your territory. Applications are reviewed by our team before partner access and PIN-code allocation are enabled.'
              : 'Professional skincare products are available only to verified medical professionals. Submit your professional details for review.'}
          </p>
        </div>

        <section style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 20, padding: 'clamp(1.25rem, 4vw, 2.25rem)', boxShadow: '0 12px 35px rgba(15,23,42,0.05)' }}>
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.9rem 1rem', borderRadius: 12, background: '#F1F5F9', marginBottom: '1.5rem' }}>
              {status === 'APPROVED' ? <ShieldCheck color="#15803D" size={20} /> : status === 'PENDING' ? <Clock3 color="#B45309" size={20} /> : <FileCheck2 color="#0B4DA2" size={20} />}
              <div>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 800, letterSpacing: '0.08em' }}>APPLICATION STATUS</div>
                <div style={{ color: '#0F172A', fontWeight: 800 }}>{loading ? 'Loading...' : statusText}</div>
              </div>
            </div>
          )}

          {status === 'APPROVED' && isPartner ? (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <div style={{ textAlign: 'center' }}>
                <ShieldCheck size={34} color="#15803D" />
                <h2 style={{ color: '#0A192F' }}>Channel partner account approved</h2>
                <p style={{ color: '#64748B' }}>Review the program acknowledgment before viewing your partner dashboard.</p>
              </div>
              {!(account?.partner?.agreements || []).some((item) => item.agreementVersion === PARTNER_AGREEMENT_VERSION) ? (
                <form onSubmit={acceptPartnerAcknowledgment} style={{ border: '1px solid #E2E8F0', borderRadius: 14, padding: '1.1rem', display: 'grid', gap: '0.9rem' }}>
                  <h3 style={{ color: '#0A192F', margin: 0 }}>Partner Program Acknowledgment</h3>
                  <p style={{ color: '#64748B', fontSize: 13, lineHeight: 1.6, margin: 0 }}>This operational acknowledgment records that you have read the current partner program notes. It does not replace a separate signed commercial agreement or define tax, payment-cycle, or exclusivity terms.</p>
                  <ul style={{ color: '#334155', fontSize: 14, lineHeight: 1.7, paddingLeft: 20, margin: 0 }}>
                    <li>PIN-code territories identify the delivery areas used to attribute qualifying orders. Allocation does not by itself grant exclusive distribution rights.</li>
                    <li>The commission percentage assigned to your account is the rate used to calculate commission on orders attributed to your active territory after payment is successfully captured.</li>
                    <li>Commission records are provisional until reviewed and marked approved or paid by Fulcrum Cosmotech. Refunds, cancellations, disputes, and other adjustments may affect settlement.</li>
                    <li>You are responsible for keeping your business and contact information accurate and following applicable laws and Fulcrum brand guidelines.</li>
                  </ul>
                  <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: '#334155', fontSize: 13, lineHeight: 1.5 }}>
                    <input type="checkbox" checked={agreementChecked} onChange={(event) => setAgreementChecked(event.target.checked)} style={{ marginTop: 3 }} />
                    I have read and acknowledge these partner program operating notes.
                  </label>
                  <button type="submit" disabled={acceptingAgreement || !agreementChecked} style={{ border: 0, borderRadius: 999, padding: '0.85rem 1.25rem', background: '#0B4DA2', color: '#FFFFFF', fontWeight: 800, opacity: acceptingAgreement || !agreementChecked ? 0.55 : 1, cursor: acceptingAgreement ? 'wait' : 'pointer' }}>
                    {acceptingAgreement ? 'Recording...' : 'Acknowledge and Continue'}
                  </button>
                </form>
              ) : (
                <>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem' }}>
                <strong style={{ color: '#0A192F' }}>Assigned PIN-code territories</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {(account?.partner?.territories || []).length ? account.partner.territories.map((territory) => (
                    <span key={territory.id} style={{ background: '#EAF2FF', color: '#0B4DA2', borderRadius: 999, padding: '0.4rem 0.75rem', fontWeight: 800 }}>{territory.pinCode}</span>
                  )) : <span style={{ color: '#64748B' }}>PIN codes have not been assigned yet.</span>}
                </div>
              </div>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem' }}>
                <strong style={{ color: '#0A192F' }}>Commission activity</strong>
                {(account?.partner?.commissions || []).length ? account.partner.commissions.map((commission) => (
                  <div key={commission.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderTop: '1px solid #E2E8F0', padding: '0.7rem 0', marginTop: 8 }}>
                    <span>{commission.order?.orderNumber || commission.pinCode} · {commission.status}{commission.order?.paymentStatus === 'REFUNDED' || commission.order?.paymentStatus === 'PARTIALLY_REFUNDED' ? ' · order refund adjustment' : ''}</span>
                    <strong>₹ {(commission.amountPaise / 100).toLocaleString('en-IN')}</strong>
                  </div>
                )) : <p style={{ color: '#64748B', marginBottom: 0 }}>No commission records yet.</p>}
              </div>
                </>
              )}
            </div>
          ) : status === 'APPROVED' && !isPartner ? (
            <div style={{ padding: '0.25rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <ShieldCheck size={34} color="#15803D" />
                <h2 style={{ color: '#0A192F' }}>Professional access approved</h2>
                <p style={{ color: '#64748B' }}>Your account is verified. You can now view professional skincare products.</p>
              </div>
              <ProductsPage audience="PROFESSIONAL" openSkincareDetail={openSkincareDetail} />
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: 'grid', gap: '1rem' }}>
              {isPartner ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1rem' }}>
                    <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Business name<input required maxLength={160} style={fieldStyle} value={form.businessName} onChange={update('businessName')} /></label>
                    <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Contact person<input required maxLength={120} style={fieldStyle} value={form.contactName} onChange={update('contactName')} /></label>
                    <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Phone<input required maxLength={30} style={fieldStyle} value={form.phone} onChange={update('phone')} /></label>
                    <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Email<input required type="email" style={fieldStyle} value={form.email} onChange={update('email')} /></label>
                    <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>City<input required style={fieldStyle} value={form.city} onChange={update('city')} /></label>
                    <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>State<input required style={fieldStyle} value={form.state} onChange={update('state')} /></label>
                  </div>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Business address<textarea required rows={3} style={fieldStyle} value={form.address} onChange={update('address')} /></label>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Additional information<textarea rows={3} style={fieldStyle} value={form.message} onChange={update('message')} /></label>
                </>
              ) : (
                <>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Medical registration / licence number<input required maxLength={100} style={fieldStyle} value={form.licenseNumber} onChange={update('licenseNumber')} /></label>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Clinic / hospital name<input required maxLength={150} style={fieldStyle} value={form.clinicName} onChange={update('clinicName')} /></label>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '0.9rem 1rem', borderRadius: 12, background: '#FFF7ED', color: '#9A3412', fontSize: 13, lineHeight: 1.5 }}>
                    <AlertCircle size={18} style={{ flexShrink: 0 }} />
                    Upload your medical registration proof after submitting these details. Professional products remain restricted until an administrator approves your verification.
                  </div>
                  {account?.id && user && (
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', display: 'grid', gap: '0.75rem' }}>
                      <strong style={{ color: '#0A192F' }}>Verification documents</strong>
                      <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Document type
                        <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} style={fieldStyle}>
                          <option value="MEDICAL_LICENSE">Medical registration / licence</option>
                          <option value="CLINIC_REGISTRATION">Clinic registration</option>
                          <option value="OTHER">Other supporting document</option>
                        </select>
                      </label>
                      <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setDocumentFile(e.target.files?.[0] || null)} />
                      <button type="button" disabled={uploadingDocument || !documentFile} onClick={uploadDocument} style={{ border: '1px solid #0B4DA2', borderRadius: 999, padding: '0.7rem 1rem', color: '#0B4DA2', background: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
                        {uploadingDocument ? 'Uploading securely...' : 'Upload Document'}
                      </button>
                      {(account.documents || []).map((doc) => <div key={doc.id} style={{ color: '#475569', fontSize: 13 }}>{doc.documentType.replaceAll('_', ' ')} · {doc.originalName}</div>)}
                      <small style={{ color: '#64748B' }}>Accepted: PDF, JPEG, PNG. Maximum file size: 5 MB.</small>
                    </div>
                  )}
                </>
              )}
              {error && <p role="alert" style={{ color: '#B91C1C', margin: 0 }}>{error}</p>}
              {notice && <p role="status" style={{ color: '#15803D', margin: 0 }}>{notice}</p>}
              {!user && <p style={{ color: '#64748B', margin: 0 }}>Please sign in or create an account before submitting an application.</p>}
              <button type="submit" disabled={submitting || loading || status === 'PENDING'} style={{ border: 0, borderRadius: 999, padding: '0.9rem 1.5rem', background: '#F36F21', color: '#FFFFFF', fontWeight: 800, cursor: submitting ? 'wait' : 'pointer', opacity: submitting || loading || status === 'PENDING' ? 0.65 : 1 }}>
                {submitting ? 'Submitting...' : status === 'PENDING' ? 'Application under review' : isPartner ? 'Submit Partner Application' : 'Submit Verification Details'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};


// Professional skincare: visible and purchasable by everyone — no licence
// or verification gate (Salman, 23 Dec 2026). Doctor-specific notice plus
// optional Doctor Name / Hospital Name, stored locally and attached to
// the order at checkout. Products show whether the fields are filled or not.
const ProfessionalSkincarePage = ({ openSkincareDetail }) => {
  const [details, setDetails] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fulcrum_professional_details') || '{}'); }
    catch { return {}; }
  });
  const update = (key) => (event) => {
    const next = { ...details, [key]: event.target.value };
    setDetails(next);
    try { localStorage.setItem('fulcrum_professional_details', JSON.stringify(next)); } catch { /* ignore */ }
  };
  const inputStyle = { ...fieldStyle, fontSize: 16, minHeight: 48 };
  return (
    <main style={{ background: '#F8FAFC', minHeight: '65vh', padding: '1.25rem 1rem 3rem' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1rem' }}>
        <section aria-label="Professional use notice" style={{
          background: '#FFF7ED', border: '1px solid #FDBA74', borderRadius: 16,
          padding: '1rem 1.1rem', display: 'grid', gap: '0.85rem',
        }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <AlertCircle size={22} color="#EA580C" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: '#9A3412', fontSize: '1rem' }}>Doctor-specific products</strong>
              <p style={{ color: '#7C2D12', margin: '0.3rem 0 0', lineHeight: 1.55, fontSize: '0.92rem' }}>
                These are professional-use items made for doctors and clinics. They are
                not recommended for general consumers — please buy only if you are a
                medical professional or under a doctor's guidance.
              </p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0.75rem' }}>
            <label style={{ display: 'grid', gap: 6, color: '#7C2D12', fontWeight: 700, fontSize: '0.9rem' }}>
              Doctor Name
              <input style={inputStyle} maxLength={120} placeholder="Dr. Your Name"
                value={details.doctorName || ''} onChange={update('doctorName')} autoComplete="name" />
            </label>
            <label style={{ display: 'grid', gap: 6, color: '#7C2D12', fontWeight: 700, fontSize: '0.9rem' }}>
              Hospital Name
              <input style={inputStyle} maxLength={160} placeholder="Hospital / clinic name"
                value={details.hospitalName || ''} onChange={update('hospitalName')} autoComplete="organization" />
            </label>
          </div>
        </section>
        <ProductsPage audience="PROFESSIONAL" openSkincareDetail={openSkincareDetail} />
      </div>
    </main>
  );
};

export const AccessProgramsPage = ({ mode = 'doctor', openAuthModal, openSkincareDetail }) => (
  mode === 'partner'
    ? <AccessProgramsPageInner mode={mode} openAuthModal={openAuthModal} openSkincareDetail={openSkincareDetail} />
    : <ProfessionalSkincarePage openSkincareDetail={openSkincareDetail} />
);
