import { Bot, BarChart, BookOpen, BrainCircuit } from 'lucide-react';

const features = [
  {
    icon: <Bot size={32} />,
    title: 'Realistic AI Interviewer',
    description: 'Engage with an AI that adapts its questions and follow-ups based on your responses.'
  },
  {
    icon: <BarChart size={32} />,
    title: 'Instant, Detailed Feedback',
    description: 'Receive immediate analysis on your communication, technical skills, and problem-solving approach.'
  },
  {
    icon: <BookOpen size={32} />,
    title: 'Comprehensive Question Bank',
    description: 'Practice with a vast library of questions for various roles like Frontend, Backend, and DevOps.'
  },
  {
    icon: <BrainCircuit size={32} />,
    title: 'Personalized Learning Paths',
    description: 'Our AI identifies your weak spots and suggests specific areas to focus on for improvement.'
  }
];

const FeaturesSection = () => {
  return (
    <section id="features" className="w-full py-20 px-4 bg-surface">
      <div className="max-w-6xl mx-auto text-center">
        <h5 className="text-3xl font-bold text-black dark:text-white mb-4">Why HeloqAI?</h5>
        <p className="text-lg text-text-secondary mb-12">Everything you need to conquer the interview process.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="p-6 rounded-2xl bg-themebackground border border-border shadow-md hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center size-16 rounded-xl bg-gradient-to-br from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] text-white mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">{feature.title}</h3>
              <p className="text-text-secondary">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;