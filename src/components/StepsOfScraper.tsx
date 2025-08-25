import { Link, BarChart3, Wand2, ShoppingCart, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ScraperAtHomePage from './ScraperAtHomepage';


const steps = [
    {
        id: 1,
        title: 'Submit Product Link',
        description: 'Paste the Amazon product link into the input field and click the Analyze button.',
        color: 'bg-[#ee8245]',
        icon: <Link className="size-10 text-[#ee8245] z-10" />,
    },
    {
        id: 2,
        title: 'View Score & Enhance',
        description: 'Review the product listing with its validation score and click Enhance Listing.',
        color: 'bg-purple-600',
        icon: <BarChart3 className="Size-10 text-[#ee8245] z-10" />,
    },
    {
        id: 3,
        title: 'Compare Listings',
        description: 'See a side-by-side comparison of your original and AI-enhanced listings with scores.',
        color: 'bg-blue-600',
        icon: <Wand2 className="Size-10 text-[#ee8245] z-10" />,
    },
    {
        id: 4,
        title: 'Boost Your Sales',
        description: 'Use the enhanced listing on Amazon to improve SEO and drive more sales.',
        color: 'bg-green-600',
        icon: <ShoppingCart className="w-7 h-7 text-[#ee8245] z-10" />,
    },
];

export default function ScrollStackedSteps() {
    const navigate = useNavigate();
    const [scraperOpen, setScraperOpen] = useState(false);
    return (
        <div>
            <div className="w-full relative bg-[#fff4e5] flex flex-col justify-center items-center  p-5">
                <div className="w-full max-w-6xl text-5xl font-bold my-10">
                    <h1>
                        Listing Enhancement <br /> With Just 4 Steps
                    </h1>
                </div>
                {steps.map((step, index) => (
                    <div
                        key={step.id}
                        className="sticky top-10 py-10 px-8 flex items-center justify-between h-auto z-0 bg-[#ffffff] border border-gray-800 shadow-xl w-full max-w-6xl my-10 rounded-2xl transition-all duration-500"
                        style={{ zIndex: index + 1 }}
                    >
                        {/* Left: Text Content */}
                        <div className="flex flex-col items-start text-left gap-3 max-w-xl">
                            {/* Step Number */}
                            <div className="text-5xl font-extrabold text-gray-400 tracking-wide">0{step.id}</div>

                            {/* Title with gradient badge */}
                            <div
                                className={`text-white px-6 py-2 rounded-md font-semibold text-2xl shadow-md bg-[#ee8245]`}
                            >
                                {step.title}
                            </div>

                            {/* Description */}
                            <p className="text-gray-600 leading-relaxed text-lg">{step.description}</p>
                        </div>

                        {/* Right: Icon with logo and glassmorphism */}
                        <div className="relative w-24 h-24 rounded-full items-center justify-center bg-white/20 backdrop-blur-md shadow-lg border border-gray-300 hidden sm:flex">
                            <div className="absolute inset-0 w-full h-full rounded-full bg-white/10 backdrop-blur-sm" />
                            {step.icon}

                            {/* If you want to add a logo inside or on top of the icon, you can do something like below */}
                            {/* <img src="/logo.png" className="absolute bottom-1 right-1 w-6 h-6" alt="Logo" /> */}
                        </div>
                    </div>
                ))}
            </div>
            <div className="w-full flex justify-center bg-[#fff4e5] pb-16 pt-7">
                <button
                    className="group bg-[#ee8245] hover:bg-[#ee8245]/90 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-[#ee8245]/25 animate-pulse hover:animate-none"
                    onClick={() => setScraperOpen(true)}
                >
                    Try This Feature
                    <Zap className="inline-block ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-12 transition-transform duration-300" />
                </button>
            </div>
            <ScraperAtHomePage open={scraperOpen} setOpen={setScraperOpen} />
        </div>
    );
}
