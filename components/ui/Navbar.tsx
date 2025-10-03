import Link from 'next/link';
import ToggleSwitch from './ToggleSwitch';

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 w-full bg-surface dark:bg-gray-950 shadow-sm">
      <nav className="flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        
        <Link href="/">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)]">
            HeloqAI.
          </h1>
        </Link>
        
        <div className="hidden md:flex items-center space-x-8">
          <Link href="#features" className="text-text-secondary hover:text-text-primary transition-colors duration-200">
            Features
          </Link>
          <Link href="#how-it-works" className="text-text-secondary hover:text-text-primary transition-colors duration-200">
            How It Works
          </Link>
          <Link href="#pricing" className="text-text-secondary hover:text-text-primary transition-colors duration-200">
            Pricing
          </Link>
          <Link href="#faq" className="text-text-secondary hover:text-text-primary transition-colors duration-200">
            FAQ
          </Link>
        </div>
        
        <div className="flex items-center space-x-4">
          <ToggleSwitch />
          <Link href="/dashboard" className="hidden sm:block text-text-secondary hover:text-text-primary transition-colors duration-200">
            Sign In
          </Link>
          <Link href="/dashboard" className="px-5 py-2.5 text-white text-sm font-semibold rounded-lg bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] hover:opacity-90 transition-opacity">
            Get Started
          </Link>
        </div>

      </nav>
    </header>
  );
};

export default Navbar;