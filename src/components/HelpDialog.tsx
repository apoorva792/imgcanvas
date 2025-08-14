// HelpDialog.tsx
import { Dialog } from '@headlessui/react';
import { useState, useEffect } from 'react';
// import { Swiper, SwiperSlide } from 'swiper/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const stepsBulkListing = [
    {
        title: 'Step 1: Download Sample Template',
        description: 'Click on the "Download Sample Template" button to get the correct format.',
        image: '/src/components/Assests/Bulk Steps/step1.mp4',
    },
    {
        title: 'Step 2: Upload Your Document',
        description: 'Use the Upload button to select your document.',
        image: '/src/components/Assests/Bulk Steps/step2.mp4',
    },
    {
        title: 'Step 3: Click Upload and Process',
        description: 'This will start processing your uploaded document.',
        image: '/src/components/Assests/Bulk Steps/step3.mp4',
    },
    {
        title: 'Step 4: Wait for Processing',
        description: 'The system will process the document. Please be patient.',
        image: '/src/components/Assests/Bulk Steps/step4.png',
    },
    {
        title: 'Step 5: View Listing',
        description: 'Click "View Listing" to see the processed data.',
        image: '/src/components/Assests/Bulk Steps/step5.mp4',
    },
    {
        title: 'Step 6: Review the Listings',
        description: 'Check if all the data looks correct in the listing view.',
        image: '/src/components/Assests/Bulk Steps/step6.mp4',
    },
    {
        title: 'Step 7: Download Enriched File',
        description: 'Click on "Download Enriched" if you want to save the output.',
        image: '/src/components/Assests/Bulk Steps/step7.mp4',
    },
];

const stepsManualListing = [
    {
        title: 'Step 1: Enter Product Details',
        description: 'Manually enter the product name and description in the provided fields.',
        image: '/src/components/Assests/Manual Steps/step1&step2.png',
    },
    {
        title: 'Step 2: Enrich Your Listing',
        description: 'Click on the "Enrich Listing" button to enhance your product listing.',
        image: '/src/components/Assests/Manual Steps/step2.mp4',
    },
    {
        title: 'Step 3: Wait for Processing',
        description: 'The system will process the listing and enrich the content. Please wait...',
        image: '/src/components/Assests/Manual Steps/step3.png',
    },
    {
        title: 'Step 4: Review the Fields',
        description: 'Once the process is complete, review the enriched fields for accuracy.',
        image: '/src/components/Assests/Manual Steps/step4.png',
    },
    {
        title: 'Step 5: View on Amazon',
        description: 'Click on "View on Amazon" to preview how your listing will appear on Amazon.',
        image: '/src/components/Assests/Manual Steps/step5.mp4',
    },
    {
        title: 'Step 6: Check Validation Score',
        description: 'See your current validation score to understand how optimized your listing is.',
        image: '/src/components/Assests/Manual Steps/step6&step7.png',
    },
    {
        title: 'Step 7: Save and Export',
        description: 'Click "Save Listing" once everything is finalized, and then "Export CSV" to download the data.',
        image: '/src/components/Assests/Manual Steps/step7.mp4',
    },
];


export default function HelpDialog({ isOpen, onClose, from }) {
    const [steps, setSteps] = useState([]);
    useEffect(() => {
        if (from === 'Bulk') {
            setSteps(stepsBulkListing);
        } else {
            setSteps(stepsManualListing);
        }
    }, [from]);

    return (
        <Dialog open={isOpen} onClose={onClose} className="fixed z-50 inset-0 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
                <Dialog.Panel className="w-full max-w-3xl p-6 bg-white rounded-2xl shadow-xl space-y-4">
                    <div className="flex justify-between items-center">
                        <Dialog.Title className="text-xl font-semibold">How to Use the Tool</Dialog.Title>
                        <button onClick={onClose} className="text-sm text-gray-500 hover:text-red-500">Close ✖</button>
                    </div>
                    {/* <div className="flex justify-between mb-2">
                        <button className="swiper-button-prev text-blue-600 hover:underline">← Previous</button>
                        <button className="swiper-button-next text-blue-600 hover:underline">Next →</button>
                    </div> */}
                    <Swiper
                        spaceBetween={30}
                        modules={[Navigation]}
                        // navigation
                        navigation={{
                            prevEl: '#custom-prev',
                            nextEl: '#custom-next',
                        }}
                    >
                        <div className="absolute inset-x-0 top-1/2 transform -translate-y-1/2 px-4 flex justify-between z-50">
                            <button
                                id="custom-prev"
                                className="bg-[#4b5364] text-white p-3 rounded-full shadow-md transition duration-200"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                id="custom-next"
                                className="bg-[#4b5364] text-white  p-3 rounded-full shadow-md transition duration-200"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                        {steps.map((step, index) => {
                            const isVideo = step.image.toLowerCase().endsWith('.mp4');
                            return (
                                <SwiperSlide key={index}>
                                    <div className="space-y-4 text-center">
                                        <h3 className="text-lg font-medium">{step.title}</h3>
                                        <p className="text-sm text-gray-600">{step.description}</p>

                                        {isVideo ? (
                                            <video
                                                src={step.image}
                                                controls
                                                autoPlay
                                                muted
                                                loop
                                                className="rounded-lg mx-auto max-h-80 object-contain"
                                            />
                                        ) : (
                                            <img
                                                src={step.image}
                                                alt={step.title}
                                                className="rounded-lg mx-auto max-h-80 object-contain"
                                            />
                                        )}
                                    </div>
                                </SwiperSlide>
                            );
                        })}
                    </Swiper>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
}
