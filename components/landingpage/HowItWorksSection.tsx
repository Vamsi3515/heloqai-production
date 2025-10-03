import { UserCheck, ListChecks, BotMessageSquare, BarChartBig } from 'lucide-react';

const steps = [
  {
    icon: <UserCheck size={40} className="text-[var(--color-secondary)]" />,
    title: '1. Create Your Custom Interview',
    description: 'Tell our smart assistant about your career goals. Specify your role and tech stack to generate a perfectly tailored interview experience.'
  },
  {
    icon: <ListChecks size={40} className="text-[var(--color-secondary)]" />,
    title: '2. Select Your Focus',
    description: 'From a list of custom-generated sessions, pick the interview you want to practice. Focus on technical skills, behavioral questions, or a mix of both.'
  },
  {
    icon: <BotMessageSquare size={40} className="text-[var(--color-secondary)]" />,
    title: '3. Enter the Interview Room',
    description: 'Step into a realistic interview environment and have a natural conversation with our adaptive AI. You control the pace and can end the session at any time.'
  },
  {
    icon: <BarChartBig size={40} className="text-[var(--color-secondary)]" />,
    title: '4. Get Instant Feedback',
    description: 'Instantly receive a detailed report analyzing your communication skills and answer quality. Pinpoint your strengths and discover key areas for improvement.'
  }
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="w-full py-20 lg:py-28 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h5 className="text-3xl md:text-4xl font-bold text-black dark:text-white mb-4">
          Your Path to Interview Mastery
        </h5>
        <p className="text-lg text-text-secondary mb-16 max-w-3xl mx-auto">
          Our intelligent process takes you from personalized setup to actionable feedback in four seamless steps.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center p-6 bg-themebackground rounded-xl shadow-md transition-transform hover:-translate-y-2">
              <div className="flex items-center justify-center size-20 bg-surface rounded-full border-2 border-[var(--color-secondary)]/30 mb-6">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">{step.title}</h3>
              <p className="text-text-secondary text-base flex-grow">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;