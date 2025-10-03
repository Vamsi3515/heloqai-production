const HeroSection = () => {
  return (
    <section className="relative w-full h-screen flex items-center justify-center text-center overflow-hidden pattern">
      {/* Animated Blobs Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 size-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob"></div>
        <div className="absolute top-1/4 right-1/4 size-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/2 size-72 bg-teal-500 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="relative z-10 px-4">
        <h1 className="text-4xl md:text-6xl font-extrabold text-text-primary leading-tight mb-4 animate-fadeIn">
          Ace Your Interview with HeloqAI
        </h1>
        <p className="text-lg md:text-xl text-text-secondary max-w-3xl mx-auto mb-8 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          Practice live technical and behavioral interviews with a hyper-realistic AI. Get instant, actionable feedback to land your dream job.
        </p>
        <div className="animate-fadeIn" style={{ animationDelay: '0.4s' }}>
          <a
            href="/dashboard"
            className="inline-block px-8 py-4 text-lg font-bold text-white rounded-full shadow-lg bg-gradient-to-r from-[var(--button-success-start)] to-[var(--button-success-end)] transition-transform transform hover:scale-105"
          >
            Start Your Free Trial
          </a>
          <p className="mt-4 text-sm text-text-secondary">No credit card required</p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;