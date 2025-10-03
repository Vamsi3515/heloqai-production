'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: "What types of interviews can I practice for?",
    answer: "HeloqAI is designed to handle any professional interview. While we have deep support for technical fields, our versatile platform can prepare you for interviews in marketing, sales, project management, consulting, finance, and many other industries."
  },
  {
    question: "How are the interviews personalized?",
    answer: "Our smart heloqai assistant initiates a brief conversation to understand your specific needs. It asks for the essential details required to create a truly personalized session with relevant questions and scenarios, ensuring your practice is highly effective."
  },
  {
    question: "What kind of feedback will I receive?",
    answer: "You receive an incredibly in-depth report after each session. It includes an 'Overall Performance Score', a breakdown of 'Key Metrics' like fluency and clarity, and specific lists of your 'Strengths' and 'Areas for Improvement'. Most importantly, you get a 'Question-by-Question Analysis' with targeted feedback on every answer you give."
  },
  {
    question: "Do I have to complete a full-length interview?",
    answer: "No, you have complete control. You can end the interview at any time and still receive a full feedback report on the portion you've completed. This flexibility is perfect for quick practice sessions."
  },
  {
    question: "Is my interview data kept private?",
    answer: "Absolutely. We prioritize your privacy above all else. All interview data, including video and transcripts, is encrypted and stored securely. We will never share your personal data or interview content with third parties."
  }
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="w-full py-20 lg:py-28 bg-themebackground">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h5 className="text-3xl md:text-4xl font-bold text-black dark:text-white mb-4">
            Still Have Questions?
          </h5>
          <p className="text-lg text-text-secondary">
            Find answers to common queries below. We believe in full transparency about our process and your privacy.
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border border-border rounded-lg overflow-hidden bg-surface">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center p-5 text-left font-semibold text-text-primary"
              >
                <span className="pr-4">{faq.question}</span>
                <ChevronDown 
                  className={`flex-shrink-0 transform transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`} 
                  size={20} 
                />
              </button>
              <div 
                className={`transition-all duration-300 ease-in-out overflow-hidden ${openIndex === index ? 'max-h-[300px]' : 'max-h-0'}`}
              >
                <p className="p-5 pt-0 text-text-secondary leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;