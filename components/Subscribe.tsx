"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ScreenLoader from "./ScreenLoader";
import { useUser } from "@clerk/nextjs";
import { ActivePlan } from "@/types";
import { motion } from "framer-motion";
import { addToast } from "@heroui/react";
import { AlertTriangle, CheckCircle } from "lucide-react";
import CircularLoader from "./CircularLoader";
import BusinessPlanInfoModal from "./ui/BusinessPlanInfoModal";

declare const window: any;

// --- Upgrade Warning Modal Component ---
const UpgradeModal = ({
  isOpen,
  onClose,
  onConfirm,
  planName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  planName: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-lg"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-amber-500/10">
            <AlertTriangle className="h-6 w-6 text-amber-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-black dark:text-white">
              Confirm Plan Change
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              You are about to switch to the {planName} plan.
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm text-gray-300">
          Your current plan's benefits will be immediately replaced by the new
          plan's features. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
          >
            Yes, Continue
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- PricingPlan Sub-component (for INDIVIDUALS) ---
const PricingPlan = ({
  plan,
  popular = false,
  onPayment,
  currentPlanId,
  isOrgUser,
  organizationId,
  isUserLoading,
}: {
  plan: any;
  popular?: boolean;
  onPayment: (plan: any) => void;
  currentPlanId?: string;
  isOrgUser: boolean;
  organizationId: string | null;
  isUserLoading: boolean;
}) => {
  const isCurrent = plan.priceData?.planName?.toLowerCase() === currentPlanId;

  const renderCtaButton = () => {
    if (isCurrent) {
      return (
        <div className="w-full text-center mt-8 block px-6 py-3 font-semibold rounded-lg bg-green-600 text-white flex items-center justify-center gap-2 cursor-not-allowed">
          <CheckCircle size={18} /> Current Plan
        </div>
      );
    }

    switch (plan.type) {
      case "free":
        return (
          <Link
            href="/dashboard"
            className="w-full text-center mt-8 block px-6 py-3 font-semibold rounded-lg bg-white text-black hover:bg-border transition-colors border border-black"
          >
            {plan.cta}
          </Link>
        );
      case "one-time":
        const isUpgrade =
          currentPlanId === "learner" && plan.priceData.planName === "Pro";
        const isDowngrade =
          currentPlanId === "pro" && plan.priceData.planName === "Learner";
        let ctaText = "Get Access";
        if (isUpgrade) ctaText = "Upgrade Plan";
        if (isDowngrade) ctaText = "Downgrade Plan";
        if (plan.priceData.planName === "Flexi") ctaText = "Purchase Interview";

        return (
          <button
            onClick={() => onPayment(plan)}
            className={`w-full text-center mt-8 block px-6 py-3 font-semibold rounded-lg text-white ${
              popular
                ? "bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)]"
                : "bg-gray-800 hover:bg-gray-700"
            } hover:opacity-90 transition-opacity cursor-pointer`}
          >
            {ctaText}
          </button>
        );
    }
  };

  return (
    <div
      className={`p-8 rounded-2xl border ${
        isCurrent
          ? "border-green-500"
          : popular
          ? "border-[var(--color-secondary)] shadow-xl scale-105"
          : "border-black dark:border-white"
      } bg-themebackground relative flex flex-col transition-transform hover:-translate-y-2`}
    >
      {popular && !isCurrent && (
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
      {renderCtaButton()}
    </div>
  );
};

// --- BusinessPricingPlan Sub-component (for ENTERPRISE) ---
const BusinessPricingPlan = ({
  plan,
  popular = false,
  onPayment,
}: {
  plan: any;
  popular?: boolean;
  onPayment: (plan: any) => void;
}) => {
  const renderCtaButton = () => {
    if (plan.ctaText === "Contact Sales" && plan.ctaLink) {
      return (
        <a
          href={plan.ctaLink}
          className={`w-full text-center mt-8 block px-6 py-3 font-semibold rounded-lg text-white transition-colors ${
            popular
              ? "bg-yellow-400 hover:bg-yellow-500 text-black"
              : "bg-gray-800 hover:bg-gray-700"
          }`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {plan.ctaText}
        </a>
      );
    }
    if (plan.type === "contact") {
      return (
        <a
          href={plan.ctaLink}
          className={`w-full text-center mt-8 block px-6 py-3 font-semibold rounded-lg transition-colors ${
            popular
              ? "bg-yellow-400 hover:bg-yellow-500 text-black"
              : "bg-gray-800 hover:bg-gray-700 text-white"
          }`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {plan.ctaText}
        </a>
      );
    }
    return (
      <button
        onClick={() => onPayment(plan)}
        className={`w-full text-center mt-8 block px-6 py-3 font-semibold rounded-lg ${
          popular
            ? "text-black bg-yellow-400 hover:bg-yellow-500"
            : "text-white bg-gray-800 hover:bg-gray-700"
        } transition-colors`}
      >
        {plan.ctaText}
      </button>
    );
  };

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
      {renderCtaButton()}
      <ul className="mt-8 pt-6 border-t border-black space-y-3 theme-text text-sm flex-grow">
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

// --- Main Subscribe Component ---
const Subscribe = ({
  subscription,
  loading,
  isOrgUser,
  organisationId,
  isUserLoading,
  mode,
}: {
  subscription: ActivePlan | null;
  loading: boolean;
  isOrgUser: boolean;
  organisationId: string | null;
  isUserLoading: boolean;
  mode?: string;
}) => {
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [upgradeWarning, setUpgradeWarning] = useState<{
    isOpen: boolean;
    plan: any | null;
  }>({ isOpen: false, plan: null });
  const router = useRouter();
  const { user } = useUser();
  const [isBusinessModalOpen, setIsBusinessModalOpen] = useState(false);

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
        "Create 2 Personalised Interviews",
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
      ctaText: "Contact Sales",
      ctaLink: "mailto:heloqai.app@gmail.com",
      priceData: { planId: process.env.NEXT_PUBLIC_BUSINESS_STARTUP_PLAN_ID },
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
      ctaText: "Contact Sales",
      ctaLink: "mailto:heloqai.app@gmail.com",
      priceData: { planId: process.env.NEXT_PUBLIC_BUSINESS_GROWTH_PLAN_ID },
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
      ctaText: "Contact Sales",
      ctaLink: "mailto:heloqai.app@gmail.com",
      priceData: { planId: process.env.NEXT_PUBLIC_BUSINESS_ELITE_PLAN_ID },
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
      ctaLink: "mailto:heloqai.app@gmail.com",
    },
  ];



  const proceedWithPayment = async (plan: any) => {
    setIsPaymentLoading(true);
    if (!window.Razorpay) {
      alert("Payment gateway is not ready.");
      setIsPaymentLoading(false);
      return;
    }

    let apiEndpoint = "";
    let requestBody: any = plan.priceData;
    let options: any = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      name: "HeloqAI",
      image: "/icon_1.png",
      handler: () => {
        if (isOrgUser) {
          router.push(`/org/${organisationId}/dashboard?payment=success`);
        } else {
          router.push("/dashboard?payment=success");
        }
      },
      modal: { ondismiss: () => setIsPaymentLoading(false) },
      prefill: {
        name: user?.fullName || "",
        email: user?.primaryEmailAddress?.emailAddress || "",
      },
      theme: { color: "#8B5CF6", backdrop_color: "rgba(17, 24, 39, 0.7)" },
    };

    if (plan.type === "one-time") {
      apiEndpoint = "/api/payments/create-order";
      options.description = `${plan.title} - One-Time Payment`;
    } else if (plan.type === "subscription") {
      apiEndpoint = "/api/payments/create-subscription";
      options.description = `${plan.name} - Monthly Subscription`;
    }

    try {
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) throw new Error("Server error during payment setup.");
      const data = await res.json();

      if (plan.type === "one-time") {
        options.order_id = data.orderId;
        options.amount = data.amount;
      } else {
        options.subscription_id = data.subscriptionId;
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment failed:", error);
      alert(`Sorry, something went wrong.`);
      setIsPaymentLoading(false);
    }
  };

  //subscription expiry validation
  useEffect(() => {
    fetch("/api/subscription/validation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user?.id }),
    }).catch((err) => console.error("validateSubscription API error:", err));
  }, [user?.id]);

  const handlePayment = async (plan: any) => {
    const currentPlanId = subscription?.planId;

    // Block org users from buying individual plans except Flexi
    if (isOrgUser && !(plan.priceData?.planName === "Flexi")) {
      setIsBusinessModalOpen(true);
      return;
    }

    if (plan.type === "one-time") {
      // if (plan.priceData.planName === "Flexi" && (currentPlanId === 'learner' || currentPlanId === 'pro')) {
      //   addToast({
      //     title: "Action Not Needed",
      //     description: "Your current plan already includes interviews. The Flexi plan is for topping up on the free plan.",
      //     color: "primary",
      //   });
      //   return;
      // }
      if (
        (currentPlanId === "learner" && plan.priceData.planName === "Pro") ||
        (currentPlanId === "pro" && plan.priceData.planName === "Learner")
      ) {
        setUpgradeWarning({ isOpen: true, plan: plan });
        return;
      }
    }

    // Default action for all other cases (including business subscriptions)
    proceedWithPayment(plan);
  };

  if (loading) {
    return <CircularLoader />;
  }

  return (
    <section id="pricing" className="w-full py-20 px-4">
      {isPaymentLoading && <ScreenLoader />}
      <UpgradeModal
        isOpen={upgradeWarning.isOpen}
        planName={upgradeWarning.plan?.title || ""}
        onClose={() => setUpgradeWarning({ isOpen: false, plan: null })}
        onConfirm={() => {
          if (upgradeWarning.plan) {
            proceedWithPayment(upgradeWarning.plan);
          }
          setUpgradeWarning({ isOpen: false, plan: null });
        }}
      />

      {isBusinessModalOpen && (
        <BusinessPlanInfoModal
          isOpen={isBusinessModalOpen}
          onClose={() => setIsBusinessModalOpen(false)}
          orgEmail={""}
        />
      )}

      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold theme-text">
          For Individuals
        </h2>
        <p className="text-lg theme-text mt-2 mb-12">
          One-time payments for one month of access.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
          {individualPlans.map((plan) => (
            <PricingPlan
              key={plan.title}
              plan={plan}
              popular={plan.popular}
              onPayment={handlePayment}
              currentPlanId={subscription?.planId}
              isOrgUser={isOrgUser}
              organizationId={organisationId}
              isUserLoading={isUserLoading}
            />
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
              onPayment={handlePayment}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Subscribe;
