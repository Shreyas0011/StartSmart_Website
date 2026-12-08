// The six services, used by the navigation menu and the "Work we do" section.
export const services = [
  {
    id: 'offer-social-media',
    title: 'Social Media Management',
    short: 'Build brand recall and consistent engagement.',
    details: [
      ['Strategy and content planning', 'Audience research, channel prioritisation, content pillars and posting cadence.'],
      ['Creative execution', 'Copywriting, visual concepts, short-form video and repurposing across channels.'],
      ['Community and reputation', 'Engagement playbooks, response templates and reputation monitoring.'],
      ['Performance and optimisation', 'KPI dashboards, format A/B tests and monthly insights with action plans.'],
    ],
    value: 'Builds brand recall and consistent engagement that drives loyalty and inbound leads.',
  },
  {
    id: 'offer-web-dev',
    title: 'Website Development',
    short: 'A high-converting, UX-first digital home.',
    details: [
      ['UX-first design', 'User journeys that put conversions and a clear message first.'],
      ['Responsive development', 'SEO-friendly, fast-loading sites on scalable platforms, CMS or custom.'],
      ['Conversion optimisation', 'Landing pages, forms, calls to action and analytics that capture leads.'],
      ['Maintenance and support', 'Updates, backups, security monitoring and iterative improvements.'],
    ],
    value: 'A high-converting digital home that reflects your purpose and supports your growth funnel.',
  },
  {
    id: 'offer-automation',
    title: 'Automation & Tech Lifecycle',
    short: 'Save time and scale personalised journeys.',
    details: [
      ['Process audit', 'Map current workflows and find what can be automated.'],
      ['Tool selection and integration', 'CRM, marketing automation, chatbots, payment flows and API integrations.'],
      ['Implementation', 'Workflows for lead capture, nurturing, billing and fulfilment.'],
      ['Monitoring and optimisation', 'Lifecycle analytics, error handling and continuous improvement.'],
    ],
    value: 'Saves time, reduces manual errors and scales personalised customer journeys.',
  },
  {
    id: 'offer-coaching',
    title: 'Coaching & Mentoring',
    short: 'Help teams sustain their own growth.',
    details: [
      ['Founder coaching', 'GTM clarity, messaging practice, prioritisation and growth playbooks.'],
      ['Team workshops', 'Upskilling in content, automation tools, sales operations and analytics.'],
      ['Advisory sessions', 'Quarterly planning, KPI reviews and go-to-market refinement.'],
    ],
    value: 'Gives your team repeatable skills to sustain its own growth.',
  },
  {
    id: 'offer-gtm',
    title: 'Marketing Strategy & GTM',
    short: 'Turn product-market fit into predictable revenue.',
    details: [
      ['Market and competitor research', 'Positioning, value-proposition testing and opportunity mapping.'],
      ['Go-to-market planning', 'Launch plans, channel mix, pricing and sales motions for your model.'],
      ['Demand generation', 'Integrated campaigns across organic, paid, partnerships and content.'],
      ['Sales enablement', 'Playbooks, CRM flows, lead scoring and pitch support.'],
    ],
    value: 'A clear, executable plan that converts product-market fit into predictable revenue.',
  },
  {
    id: 'offer-sales',
    title: 'Sales Strategy & Enablement',
    short: 'Shorten sales cycles and close more deals.',
    details: [
      ['Sales process design', 'Stages, metrics and hand-offs between marketing and sales.'],
      ['CRM implementation', 'Custom pipelines, automation, reporting and lead routing.'],
      ['Training and collateral', 'Scripts, email templates, decks and objection-handling frameworks.'],
      ['Performance tracking', 'Dashboards and incentive design that drive the right behaviour.'],
    ],
    value: 'Shortens sales cycles and raises close rates through structured processes.',
  },
];

export const CONTACT_EMAIL = 'shriram.hr@seenterprises.in';
export const CONTACT_HREF = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`;

// Ask other parts of the page to bring a service into view (Navbar → Services)
export const showService = (id) => window.dispatchEvent(new CustomEvent('service:show', { detail: id }));
