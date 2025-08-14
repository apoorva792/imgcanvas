import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function Metrix() {
  const [isVisible, setIsVisible] = useState(false);
  const [animatedValues, setAnimatedValues] = useState({
    asinsScraped: 0,
    asinsCompared: 0,
    activeUsers: 0,
  });

  const sectionRef = useRef(null);

  const targetValues = {
    asinsScraped: 10, // 2.5M
    asinsCompared: 51.2, // 50K
    activeUsers: 97.0, // 15K
  };

  // Trigger counter animation when in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          animateCounters();
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [isVisible]);

  const animateCounters = () => {
    const duration = 2000;
    const steps = 60;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);

      setAnimatedValues({
        asinsScraped: targetValues.asinsScraped * easeOutQuart,
        asinsCompared: targetValues.asinsCompared * easeOutQuart,
        activeUsers: targetValues.activeUsers * easeOutQuart,
      });

      if (currentStep >= steps) {
        clearInterval(interval);
        setAnimatedValues(targetValues);
      }
    }, stepDuration);
  };

  const formatNumber = (value, suffix) => {
    return `${value.toFixed(1)}${suffix}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20 bg-[#fff4e5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={sectionRef} className="text-center">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Real Impact in Real Time
            </h2>
            <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Customers depend on our platform to handle more data analysis than any other
              Amazon scraping engine, delivering insights at unprecedented scale.
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
            {/* ASINS Scraped */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-[#ffffff] rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 border-2 border-[#000000]"
            >
              <div className="text-5xl sm:text-6xl lg:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#ee8245] to-[#ee8245]/90 mb-4">
                {formatNumber(animatedValues.asinsScraped, 'k+')}
              </div>
              <div className="text-lg font-medium text-gray-700">Listings Generated</div>
              <div className="text-sm text-gray-500 mt-2">Trusted by brands to scale across SKUs</div>
            </motion.div>

            {/* ASINS Compared */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-[#ffffff] rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 border-2 border-[#000000]"
            >
              <div className="text-5xl sm:text-6xl lg:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#ee8245] to-[#ee8245]/90 mb-4">
                {formatNumber(animatedValues.asinsCompared, 'K+')}
              </div>
              <div className="text-lg font-medium text-gray-700">Keywords Injected</div>
              <div className="text-sm text-gray-500 mt-2">SEO insights built from market-wide signals</div>
            </motion.div>

            {/* Active Users */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-[#ffffff] rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 border-2 border-[#000000]"
            >
              <div className="text-5xl sm:text-6xl lg:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#ee8245] to-[#ee8245]/90 mb-4">
                {formatNumber(animatedValues.activeUsers, '%')}
              </div>
              <div className="text-lg font-medium text-gray-700">Faster Listing Creation</div>
              <div className="text-sm text-gray-500 mt-2">Replace hours of manual work with seconds of AI</div>
            </motion.div>
          </div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-center"
          >
            {/* <button className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-[#ee8245] to-[#ee8245]/90 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 overflow-hidden">
              <span className="absolute inset-0 bg-gradient-to-r from-[#ee8245]/90 to-orange-700 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></span>
              <span className="relative flex items-center space-x-2">
                <span>Contact Us</span>
                <svg
                  className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </button> */}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
