import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy - HeloqAI',
  description: 'Our commitment to protecting your personal data and privacy on the HeloqAI platform.',
};

const PrivacyPolicyPage = () => {
  return (
    <div className="bg-themebackground text-black dark:text-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-extrabold text-black dark:text-white sm:text-5xl">Privacy Policy</h1>
            <p className="mt-4 text-lg text-text-secondary">Last Updated: July 26, 2025</p>
          </div>

          <div className="prose prose-lg dark:prose-invert max-w-none text-text-secondary space-y-6">
            <p>
              HeloqAI ("we," "our," or "us") respects your privacy and is committed to protecting it through our compliance with this policy. This Privacy Policy outlines how we collect, use, protect, and handle your information when you use our platform.
            </p>
            <p>
              By using HeloqAI, you agree to the collection and use of information in accordance with this policy.
            </p>

            <h5 className="text-2xl font-bold text-black dark:text-white">1. Information We Collect</h5>
            <p>We collect several types of information from and about users of our Platform:</p>
            
            <h3 className="text-xl font-semibold text-black dark:text-white">a. Personal Information</h3>
            <ul className="list-disc list-inside space-y-2">
              <li><strong>Account Information:</strong> Name, email address, and encrypted password when you sign up. We use secure third-party services like Clerk for authentication.</li>
              <li><strong>Profile Information:</strong> Any details you voluntarily add to your profile, such as your target job role or language preference.</li>
              <li><strong>Payment Information:</strong> When you subscribe to a paid plan, your payment details are processed securely by our payment gateways (e.g., Stripe, Razorpay). We do not store or have access to your full credit card numbers.</li>
            </ul>

            <h3 className="text-xl font-semibold text-black dark:text-white">b. Usage and Interview Data</h3>
            <ul className="list-disc list-inside space-y-2">
              <li><strong>Session Data:</strong> Interview session recordings (audio and transcripts), AI-generated scores, and feedback are stored to provide you with your performance analysis.</li>
              <li><strong>Interaction Data:</strong> We log features used, pages visited, and time spent on the platform to understand usage patterns and improve our service.</li>
              <li><strong>Technical Data:</strong> Device type, browser information, and IP address for performance monitoring, debugging, and security purposes.</li>
            </ul>
            
            <h3 className="text-xl font-semibold text-black dark:text-white">c. User-Provided Content</h3>
            <ul className="list-disc list-inside space-y-2">
                <li>Any files or documents you choose to upload for analysis, such as resumes or written answers in PDF format.</li>
            </ul>


            <h5 className="text-2xl font-bold text-black dark:text-white">2. How We Use Your Information</h5>
            <p>We use the information we collect for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>To provide, maintain, and improve the features and functionality of the HeloqAI platform.</li>
              <li>To generate personalized, AI-based interview feedback for you.</li>
              <li>To monitor platform performance, detect and fix bugs, and enhance the overall user experience.</li>
              <li>To send you essential service-related communications (e.g., password resets, payment confirmations, subscription notices).</li>
              <li>To manage your account, process payments, and enforce usage limits according to your plan.</li>
              <li>To ensure the safety and security of our platform, prevent abuse, and comply with legal obligations.</li>
            </ul>

            <h5 className="text-2xl font-bold text-black dark:text-white">3. How We Protect and Share Your Data</h5>
            <p><strong>We never sell your personal data.</strong> The security of your data is a top priority. We implement the following measures:</p>
            <ul className="list-disc list-inside space-y-2">
                <li>All data is encrypted both in transit (using TLS/HTTPS) and at rest using modern encryption standards.</li>
                <li>Access to personal data is strictly limited to authorized personnel and essential third-party services who are contractually obligated to keep it confidential.</li>
                <li>We share limited data only when necessary with trusted third-party services that help us operate our platform:
                    <ul>
                        <li><strong>Authentication:</strong> With providers like Clerk to manage secure logins.</li>
                        <li><strong>AI Processing:</strong> Your interview responses are sent to AI APIs (like OpenAI and Google Gemini) to generate feedback. We do not use your data to train their public models.</li>
                        <li><strong>Payment Processing:</strong> With gateways like Stripe or Razorpay to securely handle payments.</li>
                        <li><strong>Analytics:</strong> With tools to analyze usage for service improvement. This data is anonymized wherever possible.</li>
                    </ul>
                </li>
            </ul>

            <h5 className="text-2xl font-bold text-black dark:text-white">4. Your Rights and Data Control</h5>
            <p>You have control over your personal information and hold the following rights:</p>
            <ul className="list-disc list-inside space-y-2">
                <li><strong>Access:</strong> You can request access to the personal data we hold about you.</li>
                <li><strong>Correction:</strong> You can request that we correct any inaccurate or incomplete information.</li>
                <li><strong>Deletion:</strong> You can delete your account at any time from your dashboard or by contacting us, which will permanently remove your personal data, subject to our retention policy.</li>
            </ul>
            
            <h5 className="text-2xl font-bold text-black dark:text-white">5. Data Retention</h5>
            <p>We retain your personal data for as long as your account is active or as necessary to provide you with our services. We may also retain information to comply with legal obligations, resolve disputes, and enforce our agreements.</p>

            <h5 className="text-2xl font-bold text-black dark:text-white">6. Children’s Privacy</h5>
            <p>HeloqAI is not intended for use by children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that we have collected such information, we will take steps to delete it.</p>

            <h5 className="text-2xl font-bold text-black dark:text-white">7. Changes to This Privacy Policy</h5>
            <p>We may update this policy from time to time. We will notify you of any significant changes by posting a notice on our website or by sending you an email. We encourage you to review this policy periodically.</p>
            
            <h5 className="text-2xl font-bold text-black dark:text-white">8. Contact Us</h5>
            <p>If you have any questions or concerns about this Privacy Policy or our data practices, please contact us:</p>
             <ul className="list-none space-y-2">
              <li>📧 Email: <a href="mailto:heloqai.app@gmail.com" className="text-blue-500 hover:underline">heloqai.app@gmail.com</a></li>
              {/* Please replace the placeholder domain with your actual domain */}
              <li>🌐 Website: <Link href="/" className="text-blue-500 hover:underline">www.heloqai.app</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;