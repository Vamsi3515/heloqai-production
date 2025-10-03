import { PolicyLayout } from '@/components/layouts/PolicyLayout';
import { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';

export const metadata: Metadata = {
  title: 'Privacy Policy - HeloqAI',
  description: 'Our commitment to protecting your personal data and privacy on the HeloqAI platform.',
};

// Helper component for consistent section styling
const PolicySection = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <section className="space-y-4">
    <h5 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h5>
    <div className="prose prose-lg dark:prose-invert max-w-none text-slate-600 dark:text-gray-300">
      {children}
    </div>
  </section>
);

const PrivacyPolicyPage = () => {
  return (
    <PolicyLayout title="Privacy Policy">
      <p className="text-sm text-slate-500 dark:text-gray-400">Last Updated: October 3, 2025</p>
      <p>HeloqAI ("we," "our," or "us") respects your privacy and is committed to protecting it. This policy outlines how we collect, use, and handle your information when you use our platform. By using HeloqAI, you agree to these terms.</p>

      <PolicySection title="1. Information We Collect">
        <p>We collect several types of information from and about users of our Platform:</p>
        <h3 className="text-xl font-semibold !mt-6">a. Personal Information</h3>
        <ul>
          <li><strong>Account Information:</strong> Name, email address, and encrypted password, managed by secure third-party services like Clerk.</li>
          <li><strong>Profile Information:</strong> Any details you voluntarily add to your profile.</li>
          <li><strong>Payment Information:</strong> Processed securely by our payment gateways (e.g., Stripe, Razorpay). We do not store your full credit card numbers.</li>
        </ul>
        <h3 className="text-xl font-semibold !mt-6">b. Usage and Interview Data</h3>
        <ul>
          <li><strong>Session Data:</strong> Interview recordings (audio and transcripts), AI-generated scores, and feedback.</li>
          <li><strong>Interaction Data:</strong> Features used, pages visited, and time spent on the platform.</li>
          <li><strong>Technical Data:</strong> Device type, browser information, and IP address for security and debugging.</li>
        </ul>
      </PolicySection>

      <PolicySection title="2. How We Use Your Information">
        <ul>
          <li>To provide, maintain, and improve the features of the HeloqAI platform.</li>
          <li>To generate personalized, AI-based interview feedback.</li>
          <li>To monitor performance, fix bugs, and enhance user experience.</li>
          <li>To send you essential service-related communications (e.g., password resets, payment confirmations).</li>
          <li>To ensure the safety and security of our platform and comply with legal obligations.</li>
        </ul>
      </PolicySection>

      <PolicySection title="3. How We Protect and Share Your Data">
        <p><strong>We never sell your personal data.</strong> Security is our top priority. We implement the following:</p>
        <ul>
            <li>All data is encrypted in transit (TLS/HTTPS) and at rest.</li>
            <li>Access to data is strictly limited to authorized personnel.</li>
            <li>We share limited data only with trusted third-party services necessary for operation:
                <ul>
                    <li><strong>Authentication:</strong> With Clerk to manage secure logins.</li>
                    <li><strong>AI Processing:</strong> With AI APIs (like OpenAI, Google Gemini) to generate feedback.</li>
                    <li><strong>Payment Processing:</strong> With gateways like Stripe or Razorpay.</li>
                </ul>
            </li>
        </ul>
      </PolicySection>

       <PolicySection title="4. Your Rights and Data Control">
        <p>You have control over your personal information:</p>
        <ul>
            <li><strong>Access:</strong> You can request access to the personal data we hold about you.</li>
            <li><strong>Correction:</strong> You can request that we correct any inaccurate information.</li>
            <li><strong>Deletion:</strong> You can delete your account at any time from your dashboard.</li>
        </ul>
      </PolicySection>

      <PolicySection title="5. Data Retention, Children's Privacy, and Policy Changes">
          <p>We retain your data as long as your account is active or as needed to provide services. HeloqAI is not intended for children under 13. We may update this policy from time to time and will notify you of any significant changes.</p>
      </PolicySection>

      <PolicySection title="6. Contact Us">
        <p>If you have any questions, please contact us:</p>
        <ul className="!list-none !pl-0">
            <li>📧 Email: <a href="mailto:support@heloqai.app" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">support@heloqai.app</a></li>
            <li>🌐 Website: <Link href="https://www.heloqai.app" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">www.heloqai.app</Link></li>
        </ul>
      </PolicySection>
    </PolicyLayout>
  );
};

export default PrivacyPolicyPage;