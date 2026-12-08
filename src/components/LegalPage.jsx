import { CONTACT_EMAIL, CONTACT_HREF } from '../data/services';
import { ArrowRight } from './Work';

const CONTENT = {
  privacy: {
    kicker: 'Legal · Privacy',
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: 'Information we collect',
        body: 'This website is an informational studio showcase and does not require account registration, store tracking cookies, or collect sensitive personal information automatically. If you contact us via email, we receive only the information you choose to send.',
      },
      {
        heading: 'How we use your information',
        body: 'Any contact details or project inquiries you share with Start Smart by SE are used strictly to respond to your inquiry, scope potential engagements, and communicate about ongoing work. We never sell, rent, or trade your data with third parties.',
      },
      {
        heading: 'External links & services',
        body: 'Links on this site may direct you to external email or third-party services. Those services operate under their own privacy policies and terms.',
      },
      {
        heading: 'Contact & data requests',
        body: `To ask questions about this policy or request deletion of any correspondence you have sent us, write to ${CONTACT_EMAIL}.`,
      },
    ],
  },
  terms: {
    kicker: 'Legal · Terms',
    title: 'Terms of Service',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: 'Use of this website',
        body: 'By accessing this website operated by Start Smart by SE, you agree to use its content solely for lawful, informational, and business-inquiry purposes.',
      },
      {
        heading: 'Intellectual property',
        body: 'All original copy, visual design, brand marks, code, and case-study materials presented on this site remain the property of Start Smart by SE or their respective clients and may not be copied or redistributed without written permission.',
      },
      {
        heading: 'Project engagements',
        body: 'Information on this website does not constitute a binding offer or service contract. All consulting, marketing, and engineering engagements are governed by separate written proposals and agreements.',
      },
      {
        heading: 'Updates & contact',
        body: `We may update these terms periodically to reflect changes to our studio or website. Questions can be directed to ${CONTACT_EMAIL}.`,
      },
    ],
  },
};

export default function LegalPage({ type }) {
  const doc = CONTENT[type] || CONTENT.privacy;
  return (
    <section className="legal-page" data-theme="light" aria-labelledby="legal-title">
      <div className="wrap">
        <a href="#hero" className="case-back"><ArrowRight /> Back to home</a>
        <article className="legal-card">
          <span className="work-kicker">{doc.kicker}</span>
          <h1 id="legal-title">{doc.title}</h1>
          <p className="legal-updated">{doc.updated}</p>

          <div className="legal-sections">
            {doc.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                <p>{s.body}</p>
              </section>
            ))}
          </div>

          <div className="legal-actions">
            <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
              Contact {CONTACT_EMAIL}
            </a>
            <a href="#hero" data-return className="btn btn-ghost">Back to home</a>
          </div>
        </article>
      </div>
    </section>
  );
}
