import Link from 'next/link';
import { Twitter, Linkedin, Instagram, Youtube } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        <div className="flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0">
          
          <div className="text-center md:text-left">
            <Link href="/" className="inline-block">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                HeloqAI
              </h2>
            </Link>
            <p className="text-sm">Interview with confidence</p>
          </div>

          <div className="flex flex-col items-center md:items-end space-y-4">
            <div className="flex space-x-5">
              <a href="https://x.com/heloqai" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                <Twitter />
              </a>
              <a href="https://www.linkedin.com/company/heloqai" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                <Linkedin />
              </a>
              <a href="https://www.instagram.com/heloqai.app/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                <Instagram />
              </a>
              <a href="https://www.youtube.com/@heloqai" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                <Youtube />
              </a>
            </div>
            <a 
              href="mailto:saivamsikrishna3515@gmail.com" 
              className="inline-block px-6 py-2.5 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
            >
              Contact Us
            </a>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center text-sm">
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/cancellations-and-refunds" className="hover:text-white transition-colors">Cancellations & Refunds Policy</Link>
          </div>
        </div>
        
        <p className='text-center'>&copy; {new Date().getFullYear()} HeloqAI. All rights reserved.</p>
        
      </div>
    </footer>
  );
};

export default Footer;