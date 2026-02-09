'use client';

export default function Pricing() {
  const tiers = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for getting started',
      features: [
        '5 PR reviews per month',
        'Basic code quality checks',
        'Public repositories only',
        'Community support',
      ],
      cta: 'Get Started',
      highlighted: false,
    },
    {
      name: 'Pro',
      price: '$29',
      description: 'For professional developers',
      features: [
        'Unlimited PR reviews',
        'Advanced security scanning',
        'Performance optimization',
        'Private repositories',
        'Custom rules',
        'Slack/Discord notifications',
      ],
      cta: 'Start Trial',
      highlighted: true,
    },
    {
      name: 'Team',
      price: '$99',
      description: 'For growing teams',
      features: [
        'Everything in Pro',
        'Team analytics dashboard',
        'Custom AI training',
        'Priority support',
        'SSO/SAML',
        'Up to 5 repositories',
      ],
      cta: 'Contact Sales',
      highlighted: false,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For large organizations',
      features: [
        'Self-hosted option',
        'SLA guarantees',
        'Dedicated AI models',
        'Advanced compliance',
        'On-premise deployment',
        'Dedicated support',
      ],
      cta: 'Contact Sales',
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold text-center mb-4">Pricing Plans</h1>
        <p className="text-center text-slate-600 mb-12">
          Choose the perfect plan for your needs
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-lg p-8 ${
                tier.highlighted
                  ? 'bg-primary text-white shadow-lg'
                  : 'bg-white shadow-sm'
              }`}
            >
              <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
              <p
                className={`text-sm mb-4 ${
                  tier.highlighted ? 'text-blue-100' : 'text-slate-600'
                }`}
              >
                {tier.description}
              </p>
              <div className="mb-6">
                <span className="text-4xl font-bold">{tier.price}</span>
                {tier.price !== 'Custom' && (
                  <span className={tier.highlighted ? 'text-blue-100' : 'text-slate-600'}>
                    /month
                  </span>
                )}
              </div>

              <button
                className={`w-full py-2 rounded-lg font-semibold mb-8 transition ${
                  tier.highlighted
                    ? 'bg-white text-primary hover:bg-blue-50'
                    : 'bg-primary text-white hover:bg-primary-dark'
                }`}
              >
                {tier.cta}
              </button>

              <ul className="space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span>✓</span>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
