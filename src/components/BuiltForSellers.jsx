import React, { useState, useEffect, useRef } from 'react';
import { Zap, Key, TrendingUp, Brain, Globe, BarChart3, Play, Pause } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BuiltForSellers() {
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [animatedCards, setAnimatedCards] = useState(new Set());
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);
  const navigate = useNavigate();

  const features = [
    {
      icon: Zap,
      title: "Lightning-Fast Listings",
      description: "Full titles, bullets & descriptions in seconds. AI-written, seller-approved.",
      videoPlaceholder: "listing-gen",
      gradient: "from-orange-400 to-red-500"
    },
    {
      icon: Key,
      title: "Keyword Injection",
      description: "We find and inject the best ranking keywords automatically.",
      videoPlaceholder: "keyword-inject",
      gradient: "from-blue-400 to-indigo-500"
    },
    {
      icon: TrendingUp,
      title: "Smart Content Scoring",
      description: "Our AI evaluates titles & bullets — so you always know what’s working.",
      videoPlaceholder: "seo-compliance",
      gradient: "from-green-400 to-emerald-500"
    },
    {
      icon: Brain,
      title: "Bulk or Manual Uploads",
      description: "Scale via CSV or fine-tune listings one-by-one.",
      videoPlaceholder: "human-readable",
      gradient: "from-purple-400 to-pink-500"
    },
    // {
    //   icon: Globe,
    //   title: ".com + .in + more",
    //   description: "Supports Amazon's global marketplaces.",
    //   videoPlaceholder: "global-support",
    //   gradient: "from-cyan-400 to-teal-500"
    // },
    // {
    //   icon: BarChart3,
    //   title: "Live Listing Health Score",
    //   description: "Get real-time feedback on keyword coverage, clarity, and tone.",
    //   videoPlaceholder: "health-score",
    //   gradient: "from-yellow-400 to-orange-500"
    // }
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    // Individual card observers for staggered animations
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index);
            setAnimatedCards(prev => new Set([...prev, index]));
          }
        });
      },
      { threshold: 0.2 }
    );

    cardRefs.current.forEach((ref) => {
      if (ref) cardObserver.observe(ref);
    });

    return () => {
      observer.disconnect();
      cardObserver.disconnect();
    };
  }, []);

  const VideoPlaceholder = ({ type, isHovered, gradient }) => {
    const canvasRef = useRef(null);
    const animationRef = useRef(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      let frame = 0;
      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Enhanced animations with more dynamic effects
        switch(type) {
          case 'listing-gen':
            // Improved typing animation with cursor
            ctx.fillStyle = '#ff6b35';
            const textLines = 4;
            const charsPerLine = Math.floor(canvas.width / 12);
            
            for (let line = 0; line < textLines; line++) {
              for (let i = 0; i < charsPerLine; i++) {
                const charIndex = line * charsPerLine + i;
                const typeSpeed = (frame * 0.1 - charIndex * 0.1);
                if (typeSpeed > 0) {
                  const opacity = Math.min(1, typeSpeed) * (0.7 + Math.sin(frame * 0.05 + charIndex) * 0.3);
                  ctx.globalAlpha = opacity;
                  ctx.fillRect(8 + i * 8, 15 + line * 16, 6, 3);
                }
              }
            }
            // Blinking cursor
            if (Math.sin(frame * 0.2) > 0) {
              ctx.globalAlpha = 1;
              ctx.fillRect(8 + ((frame * 0.1) % charsPerLine) * 8, 15 + Math.floor((frame * 0.1) / charsPerLine) % textLines * 16, 2, 10);
            }
            break;
          
          case 'keyword-inject':
            // Enhanced keyword injection with particle effects
            ctx.fillStyle = '#3b82f6';
            for (let i = 0; i < 12; i++) {
              const scale = Math.sin(frame * 0.08 + i * 0.8) * 0.4 + 0.8;
              const x = 15 + (i % 4) * 35 + Math.sin(frame * 0.05 + i) * 3;
              const y = 20 + Math.floor(i / 4) * 25 + Math.cos(frame * 0.05 + i) * 2;
              ctx.globalAlpha = scale * 0.9;
              
              // Main keyword box
              ctx.fillRect(x, y, 25 * scale, 8 * scale);
              
              // Particle effects
              if (isHovered) {
                ctx.fillStyle = '#60a5fa';
                for (let p = 0; p < 3; p++) {
                  const px = x + Math.cos(frame * 0.1 + i + p) * 15;
                  const py = y + Math.sin(frame * 0.1 + i + p) * 10;
                  ctx.globalAlpha = (Math.sin(frame * 0.1 + p) + 1) * 0.3;
                  ctx.beginPath();
                  ctx.arc(px, py, 2, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.fillStyle = '#3b82f6';
              }
            }
            break;
          
          case 'seo-compliance':
            // Dynamic SEO bars with growth animation
            ctx.fillStyle = '#10b981';
            const maxHeight = 50;
            for (let i = 0; i < 8; i++) {
              const baseHeight = 15 + i * 5;
              const animHeight = Math.sin(frame * 0.04 + i * 0.3) * 15 + baseHeight;
              const height = Math.min(maxHeight, animHeight);
              const width = 12;
              const x = 10 + i * 18;
              const y = 70 - height;
              
              // Gradient effect
              const gradient = ctx.createLinearGradient(0, y, 0, y + height);
              gradient.addColorStop(0, '#34d399');
              gradient.addColorStop(1, '#10b981');
              ctx.fillStyle = gradient;
              ctx.fillRect(x, y, width, height);
              
              // Glow effect on hover
              if (isHovered) {
                ctx.shadowColor = '#10b981';
                ctx.shadowBlur = 10;
                ctx.fillRect(x, y, width, height);
                ctx.shadowBlur = 0;
              }
            }
            break;
          
          case 'human-readable':
            // Flowing readable text with wave effect
            ctx.fillStyle = '#8b5cf6';
            const waveHeight = 20;
            const waveSpeed = 0.03;
            
            for (let i = 0; i < 30; i++) {
              const x = (frame * 2 + i * 8) % (canvas.width + 20) - 10;
              const baseY = 40;
              const waveY = Math.sin(x * 0.02 + frame * waveSpeed) * waveHeight;
              const y = baseY + waveY;
              
              const opacity = Math.sin(frame * 0.05 + i * 0.5) * 0.4 + 0.6;
              ctx.globalAlpha = opacity;
              
              // Different sized text blocks
              const width = 4 + (i % 3) * 2;
              const height = 2 + (i % 2);
              ctx.fillRect(x, y, width, height);
              
              // Add some dots for punctuation effect
              if (i % 7 === 0) {
                ctx.beginPath();
                ctx.arc(x + width + 2, y + height/2, 1, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            break;
          
          case 'global-support':
            // Enhanced globe with connecting lines
            ctx.strokeStyle = '#06b6d4';
            ctx.fillStyle = '#06b6d4';
            ctx.lineWidth = 1;
            
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = 25;
            
            // Draw connecting lines between points
            for (let i = 0; i < 16; i++) {
              const angle1 = (frame * 0.02 + i * Math.PI / 8);
              const angle2 = (frame * 0.02 + (i + 2) * Math.PI / 8);
              
              const x1 = centerX + Math.cos(angle1) * radius;
              const y1 = centerY + Math.sin(angle1) * radius * 0.6;
              const x2 = centerX + Math.cos(angle2) * radius;
              const y2 = centerY + Math.sin(angle2) * radius * 0.6;
              
              ctx.globalAlpha = 0.3;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }
            
            // Draw points
            for (let i = 0; i < 16; i++) {
              const angle = (frame * 0.02 + i * Math.PI / 8);
              const x = centerX + Math.cos(angle) * radius;
              const y = centerY + Math.sin(angle) * radius * 0.6;
              const size = 2 + Math.sin(angle + frame * 0.05) * 1;
              
              ctx.globalAlpha = Math.sin(angle + frame * 0.05) * 0.5 + 0.7;
              ctx.beginPath();
              ctx.arc(x, y, size, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          
          case 'health-score':
            // Animated health gauge with needle
            const gaugeX = canvas.width / 2;
            const gaugeY = canvas.height / 2 + 10;
            const gaugeRadius = 30;
            
            // Background arc
            ctx.strokeStyle = '#e5e7eb';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(gaugeX, gaugeY, gaugeRadius, Math.PI, 2 * Math.PI);
            ctx.stroke();
            
            // Progress arc
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 4;
            ctx.beginPath();
            const progress = (Math.sin(frame * 0.03) + 1) / 2;
            const endAngle = Math.PI + (Math.PI * progress);
            ctx.arc(gaugeX, gaugeY, gaugeRadius, Math.PI, endAngle);
            ctx.stroke();
            
            // Needle
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const needleAngle = Math.PI + (Math.PI * progress);
            const needleLength = gaugeRadius - 5;
            ctx.moveTo(gaugeX, gaugeY);
            ctx.lineTo(
              gaugeX + Math.cos(needleAngle) * needleLength,
              gaugeY + Math.sin(needleAngle) * needleLength
            );
            ctx.stroke();
            
            // Center dot
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(gaugeX, gaugeY, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Score text
            ctx.fillStyle = '#374151';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(Math.round(progress * 100), gaugeX, gaugeY + 20);
            break;
        }
        
        frame++;
        animationRef.current = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }, [type, isHovered]);

    return (
      <div className="relative w-full h-24 sm:h-28 md:h-32 bg-gray-100 rounded-xl overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ width: '100%', height: '100%' }}
        />
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10`}></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white opacity-70" />
        </div>
      </div>
    );
  };

  return (
    <section ref={sectionRef} className="py-10 sm:py-12 lg:py-16 xl:py-24 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className={`inline-flex items-center space-x-2 bg-orange-50 rounded-full px-3 py-2 sm:px-4 border border-orange-200 mb-4 sm:mb-6 transition-all duration-1000 ${isVisible ? 'animate-slideInDown' : 'opacity-0 -translate-y-8'}`}>
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
            <span className="text-orange-600 text-xs sm:text-sm font-semibold">CRAFTED WITH AI</span>
          </div>
          
          <h2 className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 transition-all duration-1000 ${isVisible ? 'animate-slideInUp' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: '0.2s' }}>
            <span className="inline-block">Powerful Features,</span>{' '}
            <span className="inline-block text-orange-500 relative">
              What aLister Does Best
              <div className="absolute -bottom-1 sm:-bottom-2 left-0 w-full h-2 sm:h-3 bg-orange-200 -skew-x-12 -z-10 animate-expandWidth" style={{ animationDelay: '0.8s' }}></div>
            </span>
          </h2>
          
          <p className={`text-base sm:text-xl lg:text-2xl text-gray-600 py-2 max-w-3xl mx-auto transition-all duration-1000 ${isVisible ? 'animate-fadeInUp' : 'opacity-0 translate-y-4'}`} style={{ animationDelay: '0.4s' }}>
            Built for growth-stage sellers who move fast.
          </p>
        </div>

        {/* Features Grid - Two per row on all screen sizes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 xl:gap-12 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            const isAnimated = animatedCards.has(index);
            
            return (
              <div
                key={index}
                ref={el => cardRefs.current[index] = el}
                data-index={index}
                className={`group relative bg-white rounded-2xl p-4 sm:p-6 lg:p-8 shadow-lg hover:shadow-2xl transition-all duration-700 border border-gray-100 transform ${
                  isAnimated ? 'animate-slideInUpBounce opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                } ${hoveredCard === index ? 'scale-105 rotate-1' : 'hover:scale-102'}`}
                style={{ 
                  animationDelay: `${0.1 * index}s`,
                  transform: hoveredCard === index ? 'scale(1.05) rotate(1deg)' : undefined
                }}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                {/* Floating animation background */}
                <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 rounded-2xl animate-float" style={{ animationDelay: `${index * 0.5}s` }}></div>
                
                {/* Video Placeholder */}
                {/* <div className="relative mb-4 sm:mb-6 z-10">
                  <VideoPlaceholder 
                    type={feature.videoPlaceholder} 
                    isHovered={hoveredCard === index}
                    gradient={feature.gradient}
                  />
                </div> */}


                {/* Content */}
                <div className="relative space-y-3 sm:space-y-4 z-10">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`}>
                      <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-all duration-300">
                      {feature.title}
                    </h3>
                  </div>
                  
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"></div>
                
                {/* Interactive Elements */}
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-2 group-hover:translate-x-0">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-orange-100 rounded-full flex items-center justify-center animate-pulse">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-orange-500 rounded-full"></div>
                  </div>
                </div>

                {/* Animated border on hover */}
                <div className="absolute inset-0 rounded-2xl border-2 border-orange-300 opacity-0 group-hover:opacity-50 transition-opacity duration-500 animate-borderGlow"></div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className={`text-center mt-12 sm:mt-16 transition-all duration-1000 ${isVisible ? 'animate-fadeInUp' : 'opacity-0 translate-y-8'}`} style={{ animationDelay: '1.2s' }}>
          {/* <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            Our new feature helps you export your data in desired formats.
          </p> */}
          <button className="group bg-orange-500 hover:bg-orange-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-orange-500/25 animate-pulse hover:animate-none" onClick={()=>{navigate("/app")}}>
            Try All Features
            <Zap className="inline-block ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-12 transition-transform duration-300" />
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { 
            opacity: 0; 
            transform: translateY(30px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }

        @keyframes slideInUp {
          from { 
            opacity: 0; 
            transform: translateY(40px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }

        @keyframes slideInDown {
          from { 
            opacity: 0; 
            transform: translateY(-30px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }

        @keyframes slideInUpBounce {
          0% { 
            opacity: 0; 
            transform: translateY(60px) scale(0.8); 
          }
          50% {
            opacity: 0.8;
            transform: translateY(-10px) scale(1.05);
          }
          100% { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }

        @keyframes expandWidth {
          from {
            width: 0;
          }
          to {
            width: 100%;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes borderGlow {
          0%, 100% {
            box-shadow: 0 0 5px rgba(249, 115, 22, 0.3);
          }
          50% {
            box-shadow: 0 0 20px rgba(249, 115, 22, 0.6);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-slideInUp {
          animation: slideInUp 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-slideInDown {
          animation: slideInDown 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-slideInUpBounce {
          animation: slideInUpBounce 1s ease-out forwards;
          opacity: 0;
        }

        .animate-expandWidth {
          animation: expandWidth 0.8s ease-out forwards;
          width: 0;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-borderGlow {
          animation: borderGlow 2s ease-in-out infinite;
        }

        .hover\\:scale-102:hover {
          transform: scale(1.02);
        }

        @media (max-width: 640px) {
          .grid-cols-1 {
            gap: 1rem;
          }
        }
      `}</style>
    </section>
  );
}