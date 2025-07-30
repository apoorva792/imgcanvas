import { useState } from 'react';


export default function FAQ() {
    const [openFaq, setOpenFaq] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const faqs = [
        {
            id: 1,
            question: "How accurate is the AI content?",
            answer: "We fine-tuned aLister on over 10,000 Amazon bestsellers it's battle-tested."
        },
        {
            id: 2,
            question: "Can I use this for any category?",
            answer: "Yes. aLister supports most Amazon categories including fashion, electronics, FMCG, and more."
        },
        {
            id: 3,
            question: "What if I want to edit the listing manually?",
            answer: " You can. Every field is editable before export."
        },
        {
            id: 4,
            question: "Does it support bulk uploads?",
            answer: "Yes — up to 100 SKUs per batch. More coming soon."
        },
        {
            id: 5,
            question: "What data do I need to start?",
            answer: "Just your product name, key specs, and brand. aLister handles the rest."
        },
    ];

    const toggleFaq = (id) => {
        setOpenFaq(openFaq === id ? null : id);
    };

    return (
        <div className="min-h-auto bg-white">
            {/* Navbar */}
            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
                    {/* Left side - Title */}
                    <div className="lg:sticky lg:top-20">
                        {/* Mobile View - Centered and Single Line */}
                        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight text-center block lg:hidden">
                            Frequently Asked Questions
                        </h1>

                        {/* Desktop View - Left and Broken into Lines */}
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight hidden lg:block text-left">
                            Frequently <br />
                            Asked <br />
                            Questions
                        </h1>
                    </div>

                    {/* Right side - FAQ Items */}
                    <div className="space-y-4">
                        {faqs.map((faq) => (
                            <div
                                key={faq.id}
                                className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-200"
                            >
                                <button
                                    onClick={() => toggleFaq(faq.id)}
                                    className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
                                >
                                    <span className="text-lg font-medium text-gray-900 pr-4">
                                        {faq.question}
                                    </span>
                                    <div className="flex-shrink-0">
                                        <div className={`w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center transition-transform duration-200 ${openFaq === faq.id ? 'rotate-180' : ''}`}>
                                            <div className="w-4 h-4 relative">
                                                <div className="absolute top-1/2 left-1/2 w-3 h-0.5 bg-orange-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                                                <div className={`absolute top-1/2 left-1/2 w-0.5 h-3 bg-orange-500 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 ${openFaq === faq.id ? 'opacity-0' : 'opacity-100'}`}></div>
                                            </div>
                                        </div>
                                    </div>
                                </button>

                                {openFaq === faq.id && (
                                    <div className="px-6 pb-5 border-t border-gray-100 bg-gray-50">
                                        <div className="pt-4 text-gray-700 leading-relaxed">
                                            {faq.answer}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}