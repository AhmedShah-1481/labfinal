import React, { useState } from 'react';

export function FAQ() {
  const faqs = [
    { q: 'How do I place an order?', a: 'Browse services, select a gig, choose a package, enter your requirements and click Continue. You will be asked to submit payment proof after placing the order.' },
    { q: 'How does payment work?', a: 'AdFlow Pro uses manual payment verification. After placing an order, you submit your bank transfer or mobile wallet transaction reference. An admin verifies it before work begins.' },
    { q: 'What if I am not satisfied with the delivery?', a: 'You can request a revision or open a dispute through your dashboard. Our admin team reviews all disputes fairly.' },
    { q: 'How do I become a provider?', a: 'Register with the "Sell Services" option. Once registered, you can create gigs from your provider dashboard. Each gig is reviewed by a moderator before going live.' },
    { q: 'How long does gig approval take?', a: 'Gig reviews typically take 1-3 business days. You will receive a notification once your gig is approved or if any changes are requested.' },
    { q: 'Can I cancel an order?', a: 'Orders can only be cancelled before payment is verified. After verification, you will need to open a dispute for admin review.' },
  ];

  const [open, setOpen] = useState(null);

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 80 }}>
      <div style={{ background: 'linear-gradient(160deg, var(--hero-from), var(--hero-to))', padding: '56px 20px', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 800, color: 'var(--text)', margin: '0 0 10px' }}>
          Frequently Asked Questions
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text2)', margin: 0, fontWeight: 300 }}>Everything you need to know about AdFlow Pro</p>
      </div>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 20px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {faqs.map((faq, i) => (
            <div key={i} className="af-card" style={{ overflow: 'hidden', cursor: 'pointer' }} onClick={() => setOpen(open === i ? null : i)}>
              <div style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: 0 }}>{faq.q}</h3>
                <span style={{ fontSize: 18, color: '#6366f1', flexShrink: 0, transition: 'transform 0.2s', transform: open === i ? 'rotate(45deg)' : 'rotate(0)' }}>+</span>
              </div>
              {open === i && (
                <div style={{ padding: '0 24px 18px', borderTop: '1px solid var(--border)' }}>
                  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.75, margin: '14px 0 0' }}>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Contact() {
  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 80 }}>
      <div style={{ background: 'linear-gradient(160deg, var(--hero-from), var(--hero-to))', padding: '56px 20px', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 800, color: 'var(--text)', margin: '0 0 10px' }}>
          Contact Us
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text2)', margin: 0, fontWeight: 300 }}>We're here to help. Reach out anytime.</p>
      </div>
      <div style={{ maxWidth: 560, margin: '48px auto 0', padding: '0 20px' }}>
        <div className="af-card" style={{ padding: '36px 32px' }}>
          <div style={{ marginBottom: 18 }}>
            <label className="af-label">Name</label>
            <input type="text" className="af-input" placeholder="Your name" />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label className="af-label">Email</label>
            <input type="email" className="af-input" placeholder="you@example.com" />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label className="af-label">Message</label>
            <textarea rows={5} className="af-textarea" placeholder="How can we help?" />
          </div>
          <button className="af-btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>Send Message →</button>
        </div>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text3)', marginTop: 20 }}>
          Or email us at <span style={{ color: '#6366f1', fontWeight: 600 }}>support@adflowpro.com</span>
        </p>
      </div>
    </div>
  );
}

function LegalPage({ title, subtitle, children }) {
  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 80 }}>
      <div style={{ background: 'linear-gradient(160deg, var(--hero-from), var(--hero-to))', padding: '56px 20px', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 800, color: 'var(--text)', margin: '0 0 10px' }}>{title}</h1>
        <p style={{ fontSize: 14, color: 'var(--text3)', margin: 0 }}>{subtitle}</p>
      </div>
      <div style={{ maxWidth: 760, margin: '48px auto 0', padding: '0 20px' }}>
        <div className="af-card" style={{ padding: '36px 40px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

const SectionHead = ({ children }) => (
  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 10px' }}>{children}</h2>
);
const SectionBody = ({ children }) => (
  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.75, margin: '0 0 28px' }}>{children}</p>
);

export function Terms() {
  return (
    <LegalPage title="Terms of Service" subtitle="Last updated: January 2025">
      <SectionHead>1. Acceptance of Terms</SectionHead>
      <SectionBody>By using AdFlow Pro, you agree to these terms. If you do not agree, please do not use our platform.</SectionBody>
      <SectionHead>2. User Accounts</SectionHead>
      <SectionBody>You are responsible for maintaining the confidentiality of your account credentials. You must provide accurate information when registering.</SectionBody>
      <SectionHead>3. Payments</SectionHead>
      <SectionBody>All payments are processed manually through verified bank transfers or mobile wallets. AdFlow Pro holds no liability for fraudulent transaction references submitted by users.</SectionBody>
      <SectionHead>4. Disputes</SectionHead>
      <SectionBody>In the event of a dispute, our admin team will review all evidence and make a final decision. Decisions made by admins are binding.</SectionBody>
      <SectionHead>5. Prohibited Conduct</SectionHead>
      <SectionBody>Users may not engage in fraud, harassment, spam, or any illegal activities on the platform. Violations result in immediate account suspension.</SectionBody>
    </LegalPage>
  );
}

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy" subtitle="Last updated: January 2025">
      <SectionHead>Information We Collect</SectionHead>
      <SectionBody>We collect information you provide when registering, placing orders, or contacting us, including your name, email address, and payment details.</SectionBody>
      <SectionHead>How We Use Your Information</SectionHead>
      <SectionBody>Your information is used to operate the platform, process orders, verify payments, and communicate with you about your account.</SectionBody>
      <SectionHead>Data Security</SectionHead>
      <SectionBody>We use bcrypt hashing for passwords and JWT tokens for authentication. We never store plain-text passwords.</SectionBody>
      <SectionHead>Third Parties</SectionHead>
      <SectionBody>We do not sell your personal data to third parties. Payment information is used solely for order verification purposes.</SectionBody>
      <SectionHead>Contact</SectionHead>
      <SectionBody>For privacy concerns, contact us at privacy@adflowpro.com</SectionBody>
    </LegalPage>
  );
}