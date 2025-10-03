import { PolicyLayout } from '@/components/layouts/PolicyLayout';
import { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';

export const metadata: Metadata = {
  title: 'Terms and Conditions - HeloqAI',
  description: 'The Terms and Conditions governing the use of the HeloqAI platform.',
};

const PolicySection = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <section className="space-y-4">
    <h5 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h5>
    <div className="prose prose-lg dark:prose-invert max-w-none text-slate-600 dark:text-gray-300">
      {children}
    </div>
  </section>
);

const TermsPage = () => {
  return (
    <PolicyLayout title="Terms and Conditions">
        <p className="text-sm text-slate-500 dark:text-gray-400">Last Updated: October 3, 2025</p>
        <p>Welcome to HeloqAI. By accessing or using our platform, you agree to be bound by the following Terms and Conditions. If you do not agree, you must not use our platform.</p>

        <PolicySection title="1. Use of the Platform">
            <ul>
                <li>You may use HeloqAI for its intended purpose: personal, non-commercial interview training.</li>
                <li>You must be at least 13 years of age or the minimum age required in your country.</li>
                <li>You are responsible for all activities that occur under your account.</li>
            </ul>
        </PolicySection>
        
        <PolicySection title="2. AI-Generated Content">
            <ul>
                <li>Feedback provided by our AI is for informational and training purposes only.</li>
                <li>We do not guarantee the accuracy or completeness of any AI-generated content.</li>
                <li>You should not rely on AI advice as a substitute for professional career coaching.</li>
            </ul>
        </PolicySection>

        <PolicySection title="3. Subscriptions and Payments">
            <ul>
                <li>Paid plans are billed in advance. All payments are processed through secure third-party gateways.</li>
                <li>Refunds are not generally provided. Please see our <Link href="/refund-policy" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">Refund Policy</Link> for details.</li>
            </ul>
        </PolicySection>

        <PolicySection title="4. User Conduct">
            <p>You agree not to use the platform to engage in harassment, transmit malware, or attempt to reverse-engineer the service. Violating these rules may result in account termination.</p>
        </PolicySection>
        
        <PolicySection title="5. Privacy">
            <p>Your privacy is important to us. Our data handling practices are detailed in our <Link href="/privacy" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">Privacy Policy</Link>, which is part of these Terms.</p>
        </PolicySection>
        
        <PolicySection title="6. Contact Information">
             <p>If you have any questions about these Terms, please contact us:</p>
            <ul className="!list-none !pl-0">
                <li>📧 Email: <a href="mailto:support@heloqai.app" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">support@heloqai.app</a></li>
                <li>🌐 Website: <Link href="https://www.heloqai.app" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">www.heloqai.app</Link></li>
            </ul>
        </PolicySection>
    </PolicyLayout>
  );
};

export default TermsPage;