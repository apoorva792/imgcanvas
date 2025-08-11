import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, TrendingUp, FileText, Search, BarChart3, Zap, Users, Play, Grid3X3, Layers, Activity, Settings } from 'lucide-react';
import { ComposedChart, Bar, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from 'recharts';

export default function AlisterHeroSection() {
    const [isVisible, setIsVisible] = useState(false);
    const [animatedValue, setAnimatedValue] = useState(0);
    const [activeView, setActiveView] = useState('analytics');
    const navigate = useNavigate();

    const chartData = [
        { name: 'Tue', scraped: 300, reviews: 138, documents: 210 },
        { name: 'Wed', scraped: 500, reviews: 380, documents: 180 },
        { name: 'Thu', scraped: 478, reviews: 398, documents: 250 },
        { name: 'Fri', scraped: 589, reviews: 480, documents: 290 },
        { name: 'Sat', scraped: 639, reviews: 380, documents: 320 },
        { name: 'Sun', scraped: 749, reviews: 430, documents: 380 },
        { name: 'Mon', scraped: 800, reviews: 540, documents: 420 },
    ];

    const viewConfig = {
        overview: {
            title: 'Dashboard Overview',
            subtitle: 'Complete analytics view',
            icon: Grid3X3,
            color: 'bg-orange-100 text-orange-600'
        },
        analytics: {
            title: 'Smart Analytics',
            subtitle: 'AI-powered insights',
            icon: BarChart3,
            color: 'bg-orange-500 text-white'
        },
        reports: {
            title: 'Report Generator',
            subtitle: 'Automated reporting',
            icon: FileText,
            color: 'bg-gray-100 text-gray-600'
        },
        automation: {
            title: 'Process Automation',
            subtitle: 'Workflow optimization',
            icon: Zap,
            color: 'bg-gray-100 text-gray-600'
        }
    };

    const features = [
        'Smart Product Reviews',
        'Document Analysis',
        'Competitive Intelligence',
        'Real-time Scraping'
    ];

    useEffect(() => {
        setIsVisible(true);

        // Animate the counter
        const targetValue = 12553;
        const duration = 2000;
        const steps = 60;
        const stepValue = targetValue / steps;

        let current = 0;
        const timer = setInterval(() => {
            current += stepValue;
            if (current >= targetValue) {
                setAnimatedValue(targetValue);
                clearInterval(timer);
            } else {
                setAnimatedValue(Math.floor(current));
            }
        }, duration / steps);

        return () => clearInterval(timer);
    }, []);

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <p className="text-gray-900 font-semibold">{`${label}`}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {`${entry.dataKey}: ${entry.value.toLocaleString()}`}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="min-h-auto bg-gray-50 relative overflow-hidden pb-5">
            {/* Subtle Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 2px 2px, #ff6b35 1px, transparent 0)`,
                    backgroundSize: '30px 30px'
                }}></div>
            </div>

            {/* Floating Elements */}
            <div className="absolute top-10 sm:top-20 right-10 sm:right-20 w-32 sm:w-64 h-32 sm:h-64 bg-orange-100 rounded-full blur-3xl opacity-30 animate-pulse"></div>
            <div className="absolute bottom-10 sm:bottom-20 left-5 sm:left-10 w-40 sm:w-80 h-40 sm:h-80 bg-orange-50 rounded-full blur-3xl opacity-40 animate-pulse delay-1000"></div>

            <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:pt-8 pt-8 sm:pt-12">
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 xl:gap-20 items-center">
                    {/* Left Content */}
                    <div className={`space-y-6 sm:space-y-8 order-2 lg:order-1 ${isVisible ? 'animate-fadeIn' : 'opacity-0'}`}>
                        <div className="inline-flex items-center space-x-2 bg-orange-50 rounded-full px-3 sm:px-4 py-2 border border-orange-200">
                            <Zap className="w-3 sm:w-4 h-3 sm:h-4 text-orange-500" />
                            <span className="text-orange-600 text-xs sm:text-sm font-semibold">#1 DATA SCRAPING TOOLS</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight text-gray-900">
                            <span className={`inline-block ${isVisible ? 'animate-slideInLeft' : 'opacity-0 -translate-x-full'}`}>
                                Create Winning  
                            </span>
                            <br />
                            <span className={`inline-block ${isVisible ? 'animate-slideInLeft' : 'opacity-0 -translate-x-full'}`} style={{ animationDelay: '0.3s' }}>
                                Amazon Listings
                            </span>

                            <span className="inline-block w-2 sm:w-3"></span> {/* <- spacer between spans */}

                            <span className="text-orange-500 relative inline-block">
                                <span className={`${isVisible ? 'animate-typeWriter' : 'opacity-0'}`} style={{ animationDelay: '0.6s' }}>
                                     10x Faster with AI
                                </span>
                                <div
                                    className={`absolute -bottom-1 sm:-bottom-2 left-0 w-full h-2 sm:h-3 bg-orange-200 -skew-x-12 -z-10 ${isVisible ? 'animate-expandWidth' : 'w-0'}`}
                                    style={{ animationDelay: '1.2s' }}
                                ></div>
                            </span>

                        </h1>

                        <p className={`text-base sm:text-lg text-gray-600 leading-relaxed max-w-lg ${isVisible ? 'animate-fadeInUp' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: '0.9s' }}>
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.0s' }}>Create high-converting</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.1s' }}> Amazon listings</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.2s' }}>with aLister.</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.3s' }}> From product</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.4s' }}>data to A9</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.5s' }}>Search-rich titles,</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.6s' }}>we do the heavy lifting</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.7s' }}>- you hit publish.
</span>{' '}
                            {/* <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.8s' }}>convert</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '1.9s' }}>without</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.0s' }}>the</span>{' '}
                            <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.1s' }}>chaos.</span> */}
                            <br />
                            {/* <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.2s' }}>From</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.3s' }}>automated</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.4s' }}>product</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.5s' }}>reviews</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.6s' }}>to</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.7s' }}>real-time</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.8s' }}>document</span>{' '}
              <span className={`inline-block ${isVisible ? 'animate-fadeInWord' : 'opacity-0'}`} style={{ animationDelay: '2.9s' }}>insights.</span> */}
                        </p>

                        {/* Feature Pills */}
                        {/* <div className="flex flex-wrap gap-2 sm:gap-3">
                            {features.map((feature, index) => (
                                <div
                                    key={feature}
                                    className={`px-3 sm:px-4 py-2 bg-white rounded-full text-xs sm:text-sm text-gray-700 border border-gray-200 shadow-sm hover:shadow-md hover:border-orange-200 transition-all duration-300 ${isVisible ? 'animate-slideInUp' : 'opacity-0'
                                        }`}
                                    style={{ animationDelay: `${index * 200}ms` }}
                                >
                                    {feature}
                                </div>
                            ))}
                        </div> */}

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                            <button className="group bg-orange-500 hover:bg-orange-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-orange-500/25 text-sm sm:text-base" onClick={()=>{navigate("/app/dashboard")}}>
                                 Try aLister For Free
                                <ArrowRight className="inline-block ml-2 w-4 sm:w-5 h-4 sm:h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button className="group border-2 border-gray-300 hover:border-orange-300 text-gray-700 hover:text-orange-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold transition-all duration-300 hover:bg-orange-50 flex items-center justify-center text-sm sm:text-base">
                                <Play className="w-3 sm:w-4 h-3 sm:h-4 mr-2" />
                                  Book A Demo
                                <ArrowRight className="inline-block ml-2 w-4 sm:w-5 h-4 sm:h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>

                        {/* Reviews */}
                        {/* <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                            <div className="flex -space-x-2">
                                {[...Array(4)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-8 sm:w-10 h-8 sm:h-10 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 border-2 border-white shadow-sm flex items-center justify-center text-white font-semibold text-xs sm:text-sm"
                                    >
                                        {String.fromCharCode(65 + i)}
                                    </div>
                                ))}
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="flex space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="w-3 sm:w-4 h-3 sm:h-4 fill-orange-400 text-orange-400" />
                                    ))}
                                </div>
                                <span className="text-gray-900 font-semibold text-sm sm:text-base">4.8</span>
                                <span className="text-gray-500 text-sm sm:text-base">(150K)</span>
                            </div>
                        </div> */}
                    </div>

                    {/* Right Content - Dashboard Preview */}
                    <div className={`relative order-1 lg:order-2 ${isVisible ? 'animate-slideInRight' : 'opacity-0 translate-x-full'}`}>
                        {/* Main Dashboard Card */}
                        <div className="relative bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl border border-gray-100">
                            {/* Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 space-y-3 sm:space-y-0">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 sm:w-12 h-10 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                        {React.createElement(viewConfig[activeView].icon, {
                                            className: "w-5 sm:w-6 h-5 sm:h-6 text-orange-500"
                                        })}
                                    </div>
                                    <div>
                                        <h3 className={`text-gray-900 font-bold text-base sm:text-lg ${isVisible ? 'animate-fadeInLeft' : 'opacity-0 -translate-x-4'}`} style={{ animationDelay: '0.5s' }}>
                                            {viewConfig[activeView].title}
                                        </h3>
                                        <p className={`text-gray-500 text-xs sm:text-sm ${isVisible ? 'animate-fadeInLeft' : 'opacity-0 -translate-x-4'}`} style={{ animationDelay: '0.7s' }}>
                                            {viewConfig[activeView].subtitle}
                                        </p>
                                    </div>
                                </div>
                                <div className="px-3 sm:px-4 py-2 bg-orange-100 rounded-full">
                                    <span className="text-orange-600 text-xs sm:text-sm font-semibold flex items-center">
                                        <div className="w-2 h-2 bg-orange-500 rounded-full mr-2 animate-pulse"></div>
                                        AI Integrated
                                    </span>
                                </div>
                            </div>

                            {/* Main Metric */}
                            <div className="mb-6 sm:mb-8">
                                {/* <div className="flex items-baseline space-x-2 mb-2">
                                    <span className="text-gray-500 text-xs sm:text-sm">Reviews</span>
                                    <span className="text-green-500 text-xs sm:text-sm font-medium flex items-center">
                                        <TrendingUp className="w-3 h-3 mr-1" />
                                        +18.5%
                                    </span>
                                </div> */}
                                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1">
                                    {animatedValue.toLocaleString()}
                                </div>
                                <div className="text-gray-500 text-xs sm:text-sm">Since last week</div>
                            </div>

                            {/* Interactive Chart */}
                            <div className="h-32 sm:h-40 lg:h-48 mb-6 sm:mb-8">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 10, fill: '#9CA3AF' }}
                                        />
                                        <YAxis hide />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Bar
                                            dataKey="scraped"
                                            fill="#ff6b35"
                                            opacity={0.6}
                                            radius={[2, 2, 0, 0]}
                                            animationDuration={2000}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="reviews"
                                            stroke="#10b981"
                                            strokeWidth={3}
                                            dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                                            animationDuration={2500}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="documents"
                                            stroke="#3b82f6"
                                            strokeWidth={2}
                                            strokeDasharray="5 5"
                                            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                                            animationDuration={3000}
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>

                            {/* SEO Analytics Card */}

                        </div>

                        {/* Floating Stats Cards - Hidden on mobile */}
                        {/* <div className="hidden sm:block absolute -top-2 lg:-top-4 -right-2 lg:-right-4 bg-white rounded-xl lg:rounded-2xl p-3 lg:p-4 shadow-xl border border-gray-100 animate-bounce">
                            <div className="flex items-center space-x-2 lg:space-x-3">
                                <div className="w-8 lg:w-10 h-8 lg:h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                    <TrendingUp className="w-4 lg:w-5 h-4 lg:h-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-green-600 text-xs font-medium">SUCCESS RATE</p>
                                    <p className="text-gray-900 font-bold text-sm lg:text-lg">98.5%</p>
                                </div>
                            </div>
                        </div> */}

                        {/* <div className="hidden sm:block absolute -bottom-4 lg:-bottom-6 -left-4 lg:-left-6 bg-white rounded-xl lg:rounded-2xl p-3 lg:p-4 shadow-xl border border-gray-100 animate-pulse">
                            <div className="flex items-center space-x-2 lg:space-x-3">
                                <div className="w-8 lg:w-10 h-8 lg:h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <FileText className="w-4 lg:w-5 h-4 lg:h-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-blue-600 text-xs font-medium">DOCUMENTS</p>
                                    <p className="text-gray-900 font-bold text-sm lg:text-lg">20K+</p>
                                </div>
                            </div>
                        </div> */}

                        {/* Functional Side Navigation Icons */}
                    </div>
                </div>

                {/* Mobile Stats Cards - Shown only on mobile */}
                {/* <div className="grid grid-cols-2 gap-4 mt-8 sm:hidden">
                    <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <TrendingUp className="w-4 h-4 text-green-600" />
                            </div>
                            <div>
                                <p className="text-green-600 text-xs font-medium">SUCCESS</p>
                                <p className="text-gray-900 font-bold">98.5%</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <FileText className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-blue-600 text-xs font-medium">DOCS</p>
                                <p className="text-gray-900 font-bold">50K+</p>
                            </div>
                        </div>
                    </div>
                </div> */}
            </div>

            <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes fadeInLeft {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeInWord {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes typeWriter {
          from { 
            width: 0;
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          to { 
            width: 100%;
            opacity: 1;
          }
        }

        @keyframes expandWidth {
          from { width: 0; }
          to { width: 100%; }
        }

        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes scaleIn {
          from { 
            opacity: 0; 
            transform: scale(0.5);
          }
          to { 
            opacity: 1; 
            transform: scale(1);
          }
        }

        @keyframes fadeInScale {
          from { 
            opacity: 0; 
            transform: scale(0.8);
          }
          to { 
            opacity: 1; 
            transform: scale(1);
          }
        }

        @keyframes countUp {
          from { 
            opacity: 0;
            transform: translateY(20px) scale(0.8);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes drawCircle {
          from {
            stroke-dashoffset: ${2 * Math.PI * 40};
          }
          to {
            stroke-dashoffset: ${2 * Math.PI * 40 * (1 - 0.8)};
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 1s ease-out;
        }
        
        .animate-slideInUp {
          animation: slideInUp 0.8s ease-out forwards;
          opacity: 0;
        }
        
        .animate-slideInRight {
          animation: slideInRight 1s ease-out 0.3s forwards;
        }

        .animate-slideInLeft {
          animation: slideInLeft 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-fadeInLeft {
          animation: fadeInLeft 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-fadeInWord {
          animation: fadeInWord 0.4s ease-out forwards;
          opacity: 0;
        }

        .animate-typeWriter {
          animation: typeWriter 1s ease-out forwards;
          opacity: 0;
          overflow: hidden;
          white-space: nowrap;
        }

        .animate-expandWidth {
          animation: expandWidth 0.8s ease-out forwards;
          width: 0;
        }

        .animate-bounceIn {
          animation: bounceIn 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-scaleIn {
          animation: scaleIn 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-fadeInScale {
          animation: fadeInScale 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-countUp {
          animation: countUp 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-drawCircle {
          animation: drawCircle 2s ease-out forwards;
        }
      `}</style>
        </div>
    );
}
