import React from 'react'

const HIWVideo = () => {
    return (
        <section className="bg-white py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto text-center">
                {/* Section Title */}
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                    How It Works — <span className="text-orange-500">See It In Action</span>
                </h2>

                {/* Video/GIF Placeholder */}
                <div className="relative w-full max-w-3xl mx-auto aspect-video rounded-xl overflow-hidden shadow-lg bg-orange-100 mb-4">
                    {/* Placeholder content */}
                    <div className="absolute inset-0 flex items-center justify-center text-orange-500 text-lg font-semibold">
                        [ 🔄 Demo Video / GIF Placeholder ]
                    </div>
                </div>

                {/* Caption */}
                <p className="text-gray-600 text-lg mb-8">
                    From product data to optimized listing in under 30 seconds.
                </p>

                {/* CTA Button */}
                <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200">
                    Try It With Your Product →
                </button>
            </div>
        </section>

    )
}

export default HIWVideo