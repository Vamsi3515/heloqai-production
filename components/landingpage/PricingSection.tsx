"use client";

const PricingPlan = ({
  plan,
  popular = false,
}: {
  plan: any;
  popular?: boolean;
}) => {
  return (
    <div
      className={`p-8 rounded-2xl border ${
        popular
          ? "border-[var(--color-secondary)] shadow-xl scale-105"
          : "border-black dark:border-white"
      } bg-themebackground relative flex flex-col transition-transform hover:-translate-y-2`}
    >
      {popular && (
        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 px-4 py-1 text-sm font-semibold text-white bg-[var(--color-secondary)] rounded-full">
          Most Popular
        </div>
      )}
      <h3 className="text-2xl font-bold theme-text">{plan.title}</h3>
      <p className="mt-2 theme-text h-12">{plan.subtitle}</p>
      <div className="mt-6">
        <span className="text-4xl font-extrabold theme-text">{plan.price}</span>
        <span className="theme-text ml-1">{plan.pricePeriod}</span>
      </div>
      <ul className="mt-6 space-y-4 theme-text flex-grow">
        {plan.features.map((f: string, i: number) => (
          <li key={i} className="flex items-center text-left space-x-3">
            <svg
              className="w-5 h-5 text-green-500 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const BusinessPricingPlan = ({
  plan,
  popular = false,
}: {
  plan: any;
  popular?: boolean;
}) => {
  return (
    <div
      className={`p-8 rounded-2xl border ${
        popular
          ? "border-yellow-500 shadow-xl"
          : "border-black dark:border-white"
      } bg-themebackground relative flex flex-col`}
    >
      <h3 className="text-2xl font-bold theme-text">{plan.name}</h3>
      <p className="mt-1 text-sm theme-text h-10">{plan.target}</p>
      <div className="mt-6">
        <span className="text-4xl font-extrabold theme-text">
          {plan.pricing}
        </span>
        <span className="theme-text">
          {plan.pricing === "Custom" ? "" : "/month"}
        </span>
      </div>
      <p className="mt-1 text-sm theme-text h-10">{plan.valueProp}</p>

      <ul className="mt-8 pt-6 border-t border-border space-y-3 theme-text text-sm flex-grow">
        <li className="flex items-start text-left gap-3">
          <span className="mt-1">✅</span>
          <span>
            Up to <strong>{plan.users}</strong> users
          </span>
        </li>
        <li className="flex items-start text-left gap-3">
          <span className="mt-1">✅</span>
          <span>
            <strong>{plan.interviews}</strong> interviews/month
          </span>
        </li>
        <li className="flex items-start text-left gap-3">
          <span className="mt-1">✅</span>
          <span>
            <strong>{plan.duration}</strong> max duration
          </span>
        </li>
        {plan.features.map((feature: string, index: number) => (
          <li key={index} className="flex items-start text-left gap-3">
            <span className="mt-1">✅</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const PricingSection = () => {
  const individualPlans = [
    {
      type: "free",
      title: "Kickstarter",
      subtitle: "Experience AI feedback, free.",
      price: "₹0",
      pricePeriod: "",
      features: [
        "1 AI Interview",
        "3-Minute Sessions",
        "Create 1 Personalised Interview",
        "Basic Feedback",
      ],
      cta: "Start for Free",
    },
    {
      type: "one-time",
      title: "Flexi",
      subtitle: "For a quick practice session.",
      price: "₹19",
      pricePeriod: "/interview",
      priceData: { amount: 19, currency: "INR", planName: "Flexi" },
      features: [
        "10-Minute Session",
        "Create 1 Personalised Interview",
        "Full Feedback Report",
        "Performance Scoring",
      ],
      cta: "Purchase Interview",
    },
    {
      type: "one-time",
      title: "Learner",
      subtitle: "For consistent, regular practice.",
      price: "₹149",
      pricePeriod: "/month",
      priceData: { amount: 149, currency: "INR", planName: "Learner" },
      features: [
        "10 Interviews/month",
        "20-Minute Sessions",
        "Create Upto 15 Personalised Interviews",
        "Detailed Summary Feedback",
      ],
      cta: "Get Access",
    },
    {
      type: "one-time",
      title: "Pro",
      subtitle: "For serious job seekers.",
      price: "₹499",
      pricePeriod: "/month",
      priceData: { amount: 499, currency: "INR", planName: "Pro" },
      features: [
        "30 Interviews/month",
        "45-Minute Sessions",
        "Create Upto 40 Personalised Interviews",
        "Complete Feedback Suite",
        "Question-By-Question Analysis",
      ],
      cta: "Get Access",
      popular: true,
    },
  ];

  // const businessPlans = [
  //   { type: "subscription", name: "StartUp Edge", target: "For colleges & small teams", pricing: "₹4,999", valueProp: "Start small, scale fast.", users: "200", interviews: "1,000", duration: "30 minutes", features: ["Create Upto 1500 Personalised Interviews", "Role-based feedback", "Resume scoring (Lite)"], ctaText: "Subscribe", priceData: { planId: "YOUR_BUSINESS_STARTUP_PLAN_ID" } },
  //   { type: "subscription", name: "Growth Team", target: "For growing placement cells", pricing: "₹9,999", valueProp: "Power your hiring growth.", users: "300", interviews: "1,500", duration: "30 minutes", features: ["Create Upto 2000 Personalised Interviews", "Full feedback + scores", "Communication training", "Team performance analytics"], ctaText: "Subscribe", priceData: { planId: "YOUR_BUSINESS_GROWTH_PLAN_ID" } },
  //   { type: "subscription", name: "Elite Hiring Suite", target: "For established HR & tech colleges", pricing: "₹19,999", valueProp: "Upgrade to elite hiring.", users: "500", interviews: "2,500", duration: "30 minutes", features: ["Create Upto 3000 Personalised Interviews", "Admin dashboard access", "Voice communication assistant", "Full resume scoring"], ctaText: "Subscribe", priceData: { planId: "YOUR_BUSINESS_ELITE_PLAN_ID" }, popular: true },
  //   { type: "contact", name: "Custom Enterprise", target: "For large, custom needs", pricing: "Custom", valueProp: "Talk to sales for a custom quote.", users: "Customizable", interviews: "Unlimited", duration: "Flexible", features: ["Unlimited personalised interviews", "API access & branding", "Dedicated onboarding", "Priority support & SLA"], ctaText: "Contact Sales", ctaLink: "mailto:saivamsikrishna315@gmail.com" },
  // ];

  const businessPlans = [
    {
      type: "subscription",
      name: "StartUp Edge",
      target: "For colleges & small teams",
      pricing: `₹${process.env.NEXT_PUBLIC_STARTUP_EDGE_MONTHLY_PRICE_INR}` || "₹9,999",
      valueProp: "Start small, scale fast.",
      users: "100",
      interviews: "1,000",
      duration: "20 minutes",
      features: [
        "Create Upto 1500 Personalised Interviews",
        "Full feedback + scores",
      ],
      ctaText: "Subscribe",
      priceData: { planId: "YOUR_BUSINESS_STARTUP_PLAN_ID" },
    },
    {
      type: "subscription",
      name: "Growth Team",
      target: "For growing placement cells",
      pricing: `₹${process.env.NEXT_PUBLIC_GROWTH_TEAM_MONTHLY_PRICE_INR}` || "₹19,999",
      valueProp: "Power your hiring growth.",
      users: "200",
      interviews: "2,000",
      duration: "20 minutes",
      features: [
        "Create Upto 2500 Personalised Interviews",
        "Full feedback + scores",
        "Admin dashboard access",
      ],
      ctaText: "Subscribe",
      priceData: { planId: "YOUR_BUSINESS_GROWTH_PLAN_ID" },
    },
    {
      type: "subscription",
      name: "Elite Hiring Suite",
      target: "For established HR & tech colleges",
      pricing: `₹${process.env.NEXT_PUBLIC_ELITE_HIRING_SUITE_MONTHLY_PRICE_INR}` || "₹49,999",
      valueProp: "Upgrade to elite hiring.",
      users: "500",
      interviews: "5000",
      duration: "20 minutes",
      features: [
        "Create Upto 6000 Personalised Interviews",
        "Full feedback + scores",
        "Admin dashboard access",
      ],
      ctaText: "Subscribe",
      priceData: { planId: "YOUR_BUSINESS_ELITE_PLAN_ID" },
      popular: true,
    },
    {
      type: "contact",
      name: "Custom Enterprise",
      target: "For large, custom needs",
      pricing: "Custom",
      valueProp: "Talk to sales for a custom quote.",
      users: "Customizable",
      interviews: "Unlimited",
      duration: "Flexible",
      features: [
        "Unlimited personalised interviews",
        "Admin dashboard access",
        "Dedicated onboarding",
        "Priority support & SLA",
      ],
      ctaText: "Contact Sales",
      ctaLink: "mailto:saivamsikrishna315@gmail.com",
    },
  ];

  return (
    <section id="pricing" className="w-full py-20 px-4 bg-themebackground">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold theme-text">
          For Individuals
        </h2>
        <p className="text-lg theme-text mt-2 mb-12">
          One-time payments for one month of access.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
          {individualPlans.map((plan) => (
            <PricingPlan key={plan.title} plan={plan} popular={plan.popular} />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto text-center mt-28">
        <h2 className="text-3xl md:text-4xl font-bold theme-text mb-4">
          For Businesses and Institutions
        </h2>
        <p className="text-lg theme-text mb-12">
          Monthly subscriptions to empower your teams and students at scale.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
          {businessPlans.map((plan) => (
            <BusinessPricingPlan
              key={plan.name}
              plan={plan}
              popular={plan.popular}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
