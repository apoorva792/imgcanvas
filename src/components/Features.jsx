import { useState, useEffect } from 'react';
import { Upload, FileText, BarChart3, Search, Edit3, Database, Download, Filter, Plus, CheckCircle } from 'lucide-react';

export default function Features() {
  const [activeTab, setActiveTab] = useState('listing');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const tabs = [
    { id: 'listing', label: 'Product Listing Management', icon: Database },
    { id: 'upload', label: 'Upload New Report', icon: Upload },
    { id: 'compare', label: 'Compare Reports', icon: BarChart3 },
    { id: 'scraper', label: 'Amazon Scraper', icon: Search }
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-1000 transform ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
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
        <div className={`flex flex-wrap justify-center gap-4 mb-12 transition-all duration-1000 delay-300 transform ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
        }`}>
          {tabs.map((tab, index) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-orange-500 to-yellow-400 text-white shadow-lg shadow-orange-200 animate-pulse-slow'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
                }`}
                style={{
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <IconComponent className={`w-5 h-5 transition-transform duration-300 ${
                  activeTab === tab.id ? 'animate-bounce' : ''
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
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-300">Bulk CSV Upload</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Upload thousands of products at once using our CSV template. Perfect for large inventories and bulk operations.
                </p>
                <div className="space-y-3">
                  {[
                    'Support for 10,000+ products per upload',
                    'Auto-validation and error reporting',
                    'Duplicate detection and merging'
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
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">Manual Product Entry</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Add and edit individual products with our intuitive interface. Complete control over every detail.
                </p>
                <div className="space-y-3">
                  {[
                    'Rich text editor for descriptions',
                    'Image upload and optimization',
                    'Real-time preview and validation'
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
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">Instant Analytics</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Get immediate insights from your uploaded reports with automated analysis and key metrics.
                </p>
                <div className="space-y-3">
                  {[
                    'Revenue and profit analysis',
                    'Top performing products identification',
                    'Trend analysis and forecasting'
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
            <h2 className="text-3xl font-bold text-indigo-600 mb-8 animate-fade-in">Amazon Scraper</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Product Research */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-left group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Search className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-cyan-600 transition-colors duration-300">Product Research</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Research any Amazon product with detailed analytics including pricing, reviews, and competitor analysis.
                </p>
                <div className="space-y-3">
                  {[
                    'Real-time price tracking',
                    'Review sentiment analysis',
                    'Competitor monitoring'
                  ].map((feature, index) => (
                    <div key={index} className={`flex items-center space-x-2 text-sm text-gray-500 transition-all duration-300 delay-${index * 100} animate-fade-in-right`}>
                      <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Export */}
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-slide-in-right group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-teal-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Download className="w-6 h-6 text-white animate-bounce-slow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-teal-600 transition-colors duration-300">Export & Integration</h3>
                </div>
                <p className="text-gray-600 mb-6 transition-colors duration-300 group-hover:text-gray-700">
                  Export scraped data in multiple formats and integrate with your existing tools and workflows.
                </p>
                <div className="space-y-3">
                  {[
                    'CSV, JSON, Excel export',
                    'API integration available',
                    'Automated scheduling'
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