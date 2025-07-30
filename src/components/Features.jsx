import { useState, useEffect } from 'react';
import { Upload, FileText, BarChart3, Search, Edit3, Database, Download, Filter, Plus, CheckCircle, ArrowRight, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Features() {
  const [activeTab, setActiveTab] = useState('listing');
  const [isVisible, setIsVisible] = useState(false);

  const navigate = useNavigate();
  useEffect(() => {
    setIsVisible(true);
  }, []);

  const tabs = [
    { id: 'listing', label: 'Product Listing Management', icon: Database },
    { id: 'upload', label: 'Upload New Report', icon: Upload },
    // { id: 'compare', label: 'Compare Reports', icon: BarChart3 },
    { id: 'scraper', label: 'Listing Analyzer', icon: Search }
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
          <div className="inline-flex items-center space-x-2 bg-orange-100 text-orange-600 px-4 py-2 rounded-full text-sm font-medium mb-6 animate-pulse">
            <Plus className="w-4 h-4 animate-spin" />
            <span>FEATURES</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 animate-fade-in-up">
            Still not convinced?
            <br />
            <span className="bg-gradient-to-r from-orange-500 to-yellow-400 bg-clip-text text-transparent animate-gradient">
              Here's more you can do.
            </span>
          </h1>
        </div>

        {/* Tab Navigation */}
        <div className={`flex flex-wrap justify-center gap-4 mb-12 transition-all duration-1000 delay-300 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
          {tabs.map((tab, index) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 ${activeTab === tab.id
                  ? 'bg-gradient-to-r from-orange-500 to-yellow-400 text-white shadow-lg shadow-orange-200 animate-pulse-slow'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
                  }`}
                style={{
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <IconComponent className={`w-5 h-5 transition-transform duration-300 ${activeTab === tab.id ? 'animate-bounce' : ''
                  }`} />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Sections */}
        {activeTab === 'listing' && (
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 mb-8 animate-slide-in-up">
            <h2 className="text-3xl font-bold text-purple-600 mb-8 animate-fade-in">Product Listing Management</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Bulk CSV Upload */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-left group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Upload className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-300">100+ Products In. Optimized Listings Out.</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Upload a CSV with basic product info.
                  We’ll turn it into Amazon-ready content — titles, bullets, descriptions, and keywords — in minutes.
                </p>
                <div className="space-y-3">
                  {[
                    'Built for bulk: Supports thousands of SKUs',
                    'Enriched with relevant keywords & A9 search signals',
                    'Edit inline or download your enriched CSV instantly'
                  ].map((feature, index) => (
                    <div key={index} className={`flex items-center space-x-2 text-sm text-gray-500 transition-all duration-300 delay-${index * 100} animate-fade-in-right`}>
                      <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Entry */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-right group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Edit3 className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">Have a Product? We'll Write the Perfect Listing.</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Just give us the basics — product info, an image link — and let the AI craft it all.
                </p>
                <div className="space-y-3">
                  {[
                    'Optimized titles, keyword-rich bullets, compelling descriptions',
                    'Automatically generates 6 Amazon-ready images',
                    'Styled, formatted, and structured for performance'
                  ].map((feature, index) => (
                    <div key={index} className={`flex items-center space-x-2 text-sm text-gray-500 transition-all duration-300 delay-${index * 100} animate-fade-in-right`}>
                      <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 mb-8 animate-slide-in-up">
            <h2 className="text-3xl font-bold text-blue-600 mb-8 animate-fade-in">Upload New Report</h2>
            <p className="text-lg text-gray-600 mb-8 animate-fade-in-up delay-200">
              Upload your Amazon Business Report CSV to create a new performance snapshot
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* CSV Upload Interface */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-left group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <FileText className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors duration-300">Business Report Upload</h3>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-orange-400 transition-all duration-300 group-hover:bg-orange-50">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4 group-hover:text-orange-400 transition-colors duration-300 animate-float" />
                  <p className="text-gray-600 mb-2 group-hover:text-orange-600 transition-colors duration-300">Drop your CSV file here or click to browse</p>
                  <p className="text-sm text-gray-400 group-hover:text-orange-500 transition-colors duration-300">Supports Amazon Business Report format</p>
                </div>
              </div>

              {/* Report Analytics */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-right group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <BarChart3 className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">Business Report Comparison</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  See What Changed. And Why It Matters.
                  Upload two Amazon business reports (before & after)
                  Compare clicks, conversions, and sales — all in one place.
                </p>
                <div className="space-y-3">
                  {[
                    'Visual diffs for every key metric',
                    'Filter by ASIN, brand, or timeframe',
                    'Know exactly what worked — and double down on it',
                    `Insights that make growth repeatable.`
                  ].map((feature, index) => (
                    <div key={index} className={`flex items-center space-x-2 text-sm text-gray-500 transition-all duration-300 delay-${index * 100} animate-fade-in-right`}>
                      <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-8 mb-8 animate-slide-in-up">
            <h2 className="text-3xl font-bold text-green-600 mb-8 animate-fade-in">Select Reports to Compare</h2>
            <p className="text-lg text-gray-600 mb-8 animate-fade-in-up delay-200">
              Choose two business report snapshots to analyze performance changes
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Snapshot A */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-left group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-red-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <span className="text-white font-bold animate-pulse">A</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-red-600 transition-colors duration-300">Snapshot A (Before)</h3>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center group-hover:border-red-400 transition-all duration-300 group-hover:bg-red-50">
                  <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3 group-hover:text-red-400 transition-colors duration-300 animate-float" />
                  <p className="text-gray-600 mb-2 group-hover:text-red-600 transition-colors duration-300">Select baseline report</p>
                  <button className="text-red-500 hover:text-red-600 font-medium transition-all duration-300 hover:scale-110">Choose Report</button>
                </div>
              </div>

              {/* Snapshot B */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-right group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <span className="text-white font-bold animate-pulse">B</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-300">Snapshot B (After)</h3>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center group-hover:border-green-400 transition-all duration-300 group-hover:bg-green-50">
                  <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3 group-hover:text-green-400 transition-colors duration-300 animate-float" />
                  <p className="text-gray-600 mb-2 group-hover:text-green-600 transition-colors duration-300">Select comparison report</p>
                  <button className="text-green-500 hover:text-green-600 font-medium transition-all duration-300 hover:scale-110">Choose Report</button>
                </div>
              </div>
            </div>

            {/* Filter Options */}
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up delay-400 group">
              <div className="flex items-center space-x-3 mb-4">
                <Filter className="w-6 h-6 text-gray-600 group-hover:text-green-600 transition-colors duration-300 animate-wiggle" />
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-300">Filter Options</h3>
              </div>
              <div className="flex items-center space-x-3">
                <input type="checkbox" id="optimized" className="rounded border-gray-300 transition-transform duration-300 hover:scale-110" />
                <label htmlFor="optimized" className="text-gray-700 hover:text-green-600 transition-colors duration-300 cursor-pointer">Only show listings I optimized</label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scraper' && (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl p-8 mb-8 animate-slide-in-up">
            <h2 className="text-3xl font-bold text-indigo-600 mb-8 animate-fade-in">Listing Analyzer</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Product Research */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-left group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Search className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-cyan-600 transition-colors duration-300">Ready to List Smarter?</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                 Paste Any Amazon URL. Get an Instant Listing Score.
                  See exactly what’s holding back your listing — and how to fix it.
                </p>
                <div className="flex w-full flex-wrap justify-between">
                  {/* {[
                    'Real-time price tracking',
                    'Review sentiment analysis',
                    'Competitor monitoring'
                  ].map((feature, index) => (
                    <div key={index} className={`flex items-center space-x-2 text-sm text-gray-500 transition-all duration-300 delay-${index * 100} animate-fade-in-right`}>
                      <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
                      <span>{feature}</span>
                    </div>
                  ))} */}
                  <button className="group bg-orange-500 hover:bg-orange-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-orange-500/25 text-sm sm:text-base" onClick={() => { navigate("/app") }}>
                    Analyze Listing Score
                    <ArrowRight className="inline-block ml-2 w-4 sm:w-5 h-4 sm:h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  {/* <button className="group border-2 border-gray-300 hover:border-orange-300 text-gray-700 hover:text-orange-600 px-6 sm:px-8 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-orange-500/25 flex items-center justify-center text-sm sm:text-base">
                    <Play className="w-3 sm:w-4 h-3 sm:h-4 mr-2" />
                    Watch Demo
                    <ArrowRight className="inline-block ml-2 w-4 sm:w-5 h-4 sm:h-5 group-hover:translate-x-1 transition-transform" />
                  </button> */}
                </div>
              </div>

              {/* Data Export */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-right group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-teal-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Download className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-teal-600 transition-colors duration-300">Listing Analyzer</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">

                </p>
                <div className="space-y-3">
                  {[
                    'Get a real-time health score (title, bullets, description)',
                    'Spot SEO gaps, compliance issues, and content flaws',
                    'Instantly rewrite with AI for better visibility and conversions',
                    '“It’s like Grammarly — but for Amazon listings.”'
                  ].map((feature, index) => (
                    <div key={index} className={`flex items-center space-x-2 text-sm text-gray-500 transition-all duration-300 delay-${index * 100} animate-fade-in-right`}>
                      <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <style jsx>{`
          @keyframes fade-in-up {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slide-in-up {
            from {
              opacity: 0;
              transform: translateY(50px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slide-in-left {
            from {
              opacity: 0;
              transform: translateX(-50px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes slide-in-right {
            from {
              opacity: 0;
              transform: translateX(50px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes fade-in-right {
            from {
              opacity: 0;
              transform: translateX(20px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes float {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-10px);
            }
          }

          @keyframes bounce-slow {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-5px);
            }
          }

          @keyframes wiggle {
            0%, 100% {
              transform: rotate(0deg);
            }
            25% {
              transform: rotate(-3deg);
            }
            75% {
              transform: rotate(3deg);
            }
          }

          @keyframes pulse-slow {
            0%, 100% {
              opacity: 1;
            }
            50% {
              opacity: 0.8;
            }
          }

          @keyframes gradient {
            0% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
            100% {
              background-position: 0% 50%;
            }
          }

          .animate-fade-in-up {
            animation: fade-in-up 0.6s ease-out;
          }

          .animate-slide-in-up {
            animation: slide-in-up 0.8s ease-out;
          }

          .animate-slide-in-left {
            animation: slide-in-left 0.8s ease-out;
          }

          .animate-slide-in-right {
            animation: slide-in-right 0.8s ease-out;
          }

          .animate-fade-in-right {
            animation: fade-in-right 0.6s ease-out;
          }

          .animate-fade-in {
            animation: fade-in-up 0.6s ease-out;
          }

          .animate-float {
            animation: float 3s ease-in-out infinite;
          }

          .animate-bounce-slow {
            animation: bounce-slow 2s ease-in-out infinite;
          }

          .animate-wiggle {
            animation: wiggle 1s ease-in-out infinite;
          }

          .animate-pulse-slow {
            animation: pulse-slow 2s ease-in-out infinite;
          }

          .animate-gradient {
            background-size: 200% 200%;
            animation: gradient 3s ease infinite;
          }

          .delay-100 {
            animation-delay: 0.1s;
          }

          .delay-200 {
            animation-delay: 0.2s;
          }

          .delay-400 {
            animation-delay: 0.4s;
          }
        `}</style>
      </div>
    </div>
  );
}