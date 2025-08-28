import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Save, Download, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { listingsApi } from '@/lib/api';
import { generateAListerFilename } from '@/lib/utils';
import TextareaAutosize from 'react-textarea-autosize';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import ValidationScorecard from './ValidationScorecard';
import { TrackedButton, trackError } from "./ButtonTracker";
import HelpDialog from './HelpDialog';
import { useAuth } from '@/contexts/AuthContext';
import { usePostHog } from 'posthog-js/react';


interface Listing {
    _id: string;
    product_title: string;
    product_description: string;
    bullet_points: string[];
    backend_search_terms: string;
    keywords_list: string[];
    processing?: boolean;
}

export const AllManualListings = () => {
    const [step, setStep] = useState(0);
    const [productTitle, setProductTitle] = useState('');
    const [productDescription, setProductDescription] = useState('');
    const [sku, setSku] = useState('');
    const [asin, setAsin] = useState('');
    const [listingId, setListingId] = useState<any | null>(null);
    const [listing, setListing] = useState<Listing | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const [manualListings, setManualListings] = useState<any[]>([]);
    // const [expandedId, setExpandedId] = useState<string | null>(null);
    const [modalListing, setModalListing] = useState<any | null>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [showImagesModal, setShowImagesModal] = useState(false);
    const [activeTab, setActiveTab] = useState('structured');
    const [visibleManualCount, setVisibleManualCount] = useState(5);
    const [isShowHelp, setShowHelp] = useState(false);
    const [showMoreDialogOpen, setShowMoreDialogOpen] = useState(false);
    const posthog = usePostHog();
    const { user } = useAuth();


    // Fetch manual listings on mount
    useEffect(() => {
        const fetchManualListings = async () => {
            try {
                const res = await listingsApi.getManualListings();
                setManualListings(res.listings || res);
            } catch (e) {
                // Optionally handle error
            }
        };
        fetchManualListings();
    }, []);

    // Step 1: Submit title/description to backend
    const handleEnrich = async () => {
        if (!productTitle.trim() || !productDescription.trim()) {
            toast({ title: 'Error', description: 'Please fill in both title and description', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        try {
            // Build the request body as specified
            const requestBody = {
                sku: sku.trim() || null,
                asin: asin.trim() || null,
                title: productTitle,
                description: productDescription,
                raw_csv_source: null,
            };

            console.log('Uploading single listing with data:', requestBody);

            const response = await listingsApi.addSingleListing(requestBody);

            const newListingId = response.id;
            setListingId(newListingId);
            const data = await listingsApi.getListingById(newListingId);
            const enriched = Array.isArray(data) ? data[0] : data;
            setListing({
                _id: enriched._id,
                product_title: enriched.product_title || '',
                product_description: enriched.product_description || '',
                bullet_points: Array.isArray(enriched.bullet_points) ? enriched.bullet_points : [],
                backend_search_terms: enriched.backend_search_terms || '',
                keywords_list: Array.isArray(enriched.keywords_list) ? enriched.keywords_list : [],
                processing: enriched.processing,
            });
            setStep(2);
            toast({ title: 'Listing submitted!', description: response.message });
        } catch (error: any) {
            trackError(error, { location: 'handleEnrich', type: 'Manual Optimization' }, posthog, user);

            console.error('Enrich error:', error);
            let errorMessage = error.message;

            if (error.message.includes('timeout')) {
                errorMessage = 'The request took too long. The server might be busy. Please try again in a few minutes.';
            } else if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Network error. Please check your connection and try again.';
            }

            toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    // Step 2: Fetch enriched listing and show keywords


    // Step 3: Save updated listing
    const handleSave = async () => {
        if (!listingId) {
            console.log("missing the listing ID ")
            return;
        }
        else if (!listing) {
            console.log("missing Listing data")
            return;
        }
        setIsLoading(true);
        try {
            // Format bullet points as individual fields (only include non-empty ones)
            const bulletPointsData: any = {};
            listing.bullet_points.forEach((bullet, index) => {
                if (bullet && bullet.trim()) {
                    bulletPointsData[`bullet_point${index + 1}`] = bullet;
                }
            });

            const updateData = {
                product_title: listing.product_title,
                product_description: listing.product_description,
                backend_search_terms: listing.backend_search_terms,
                ...bulletPointsData,
            };

            // Debug logging
            console.log('Saving listing with ID:', listingId);
            console.log('Update data being sent:', updateData);

            await listingsApi.updateListing(listingId, updateData);
            toast({ title: 'Listing saved!', description: 'Your optimized listing has been saved successfully.' });
        } catch (error: any) {
            console.error('Save error:', error);
            trackError(error, { location: 'handleSave', type: 'Manual Optimization' }, posthog, user);
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    // Export as CSV
    const exportListing = () => {
        if (!listing) return;
        const csvContent = [
            'Field,Content',
            `Title,"${listing.product_title}"`,
            ...[0, 1, 2, 3, 4].map(i => `Bullet ${i + 1},"${listing.bullet_points[i] || ''}"`),
            `Description,"${listing.product_description}"`,
            `Backend Terms,"${listing.backend_search_terms}"`
        ].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = generateAListerFilename('manual-listing');
        a.click();
        window.URL.revokeObjectURL(url);
    };

    // Download a single listing as CSV
    const handleDownloadListing = async (listing: any) => {
        setIsDownloading(true);
        try {
            // Ensure listing has both filename and _id (fileId)
            const blob = await listingsApi.downloadCsvById(listing.filename, listing._id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = generateAListerFilename(`manual-listing-${listing._id}`);
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error: any) {
            trackError(error, { location: 'handleDownloadListing', type: 'Manual Optimization' }, posthog, user);

            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } finally {
            setIsDownloading(false);
        }
    };

    // Generate Images handler
    const handleGenerateImages = async () => {
        if (!imageUrl || !listing?._id) return;
        setIsLoading(true);
        try {
            const data = await listingsApi.generateImages(imageUrl, listing._id);
            setGeneratedImages(data.generated_image_links || []);
            setShowImagesModal(true);
        } catch (error: any) {
            trackError(error, { location: 'handleFenerateImages', type: 'Manual Optimization' }, posthog, user);
            toast({ title: 'Error', description: error.message || 'Failed to generate images', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    // Sort listings by updated/created time if available, else by array order
    const sortedManualListings = [...manualListings].sort((a, b) => {
        const aTime = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const bTime = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return bTime - aTime;
    });
    const visibleListings = sortedManualListings.slice(0, visibleManualCount);
    const hasMoreListings = sortedManualListings.length > visibleManualCount;

    const topFiveSources = sortedManualListings.slice(0, 5);
    const remainingSources = sortedManualListings.slice(5);

    const [progress, setProgress] = React.useState(0);
    React.useEffect(() => {
        if (isLoading) {
            setProgress(0);
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 95) return prev;
                    return prev + 1;
                });
            }, 200);

            return () => clearInterval(interval);
        } else {
            setProgress(100);
        }
    }, [isLoading]);

    const handleOpenListingAsStep = async (listing: any) => {
        if (!listing?._id) return;

        setIsLoading(true);
        setListingId(listing._id)
        try {
            const data = await listingsApi.getListingById(listing._id);
            console.log(data)
            const enriched = data
            setListing({
                _id: enriched._id,
                product_title: enriched.product_title || '',
                product_description: enriched.product_description || '',
                bullet_points: Array.isArray(enriched.bullet_points) ? enriched.bullet_points : [],
                backend_search_terms: enriched.backend_search_terms || '',
                keywords_list: Array.isArray(enriched.keywords_list) ? enriched.keywords_list : [],
                processing: enriched.processing,
            });
            setListingId(enriched._id)
            console.log(listingId)
            setStep(2);
        } catch (error: any) {
            trackError(error, { location: 'handleOpenListingAsStep', type: 'Manual Optimization' }, posthog, user);
            toast({ title: 'Error loading listing', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };
    const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'last7' | 'last30'>('all');
    const [stageFilter, setStageFilter] = useState<string>('all');

    const stageOptions = ["all", "Processing", "Processed"];


    const filteredSources = sortedManualListings.filter(src => {
        // Stage filter
        if (stageFilter !== "all") {
            if (stageFilter === "Processing" && !src.processing) return false;
            if (stageFilter === "Not Processing" && src.processing) return false;
        }

        // Date filter
        if (dateFilter !== 'all') {
            const createdDate = new Date(src.created_at);
            const now = new Date();

            if (dateFilter === 'today') {
                const isToday =
                    createdDate.getDate() === now.getDate() &&
                    createdDate.getMonth() === now.getMonth() &&
                    createdDate.getFullYear() === now.getFullYear();
                if (!isToday) return false;
            }

            if (dateFilter === 'last7') {
                const diffDays = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
                if (diffDays > 7) return false;
            }

            if (dateFilter === 'last30') {
                const diffDays = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
                if (diffDays > 30) return false;
            }
        }

        return true;
    });


    return (
        <div className="space-y-6">
            {/* {step === 2 && listing && (
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10 space-y-8 my-8">
                        <div>
                            <h2 className="text-2xl font-bold mb-1">Enriched Listing</h2>
                            <div className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-4">Step 2: Review & Save</div>
                        </div>

                        <div className="w-full">
                            <div className="flex gap-4 mb-6 border-b pb-2">
                                <button className={`text-base font-semibold px-3 py-1 rounded-t transition-colors ${activeTab === 'structured' ? 'bg-blue-100 text-blue-700' : 'text-muted-foreground hover:bg-muted/40'}`} onClick={() => setActiveTab('structured')}>Structured Output</button>
                                <button className={`text-base font-semibold px-3 py-1 rounded-t transition-colors ${activeTab === 'amazon' ? 'bg-blue-100 text-blue-700' : 'text-muted-foreground hover:bg-muted/40'}`} onClick={() => setActiveTab('amazon')}>Amazon Preview</button>
                            </div>
                            {activeTab === 'structured' && (
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="space-y-6">

                                        {listing.keywords_list && listing.keywords_list.length > 0 && (
                                            <div>
                                                <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Generated Keywords</label>
                                                <div className="flex flex-wrap gap-2 p-2 bg-gray-50 rounded-lg">
                                                    {listing.keywords_list.map((keyword) => (
                                                        <span key={keyword} className="bg-muted text-sm px-2 py-1 rounded-full shadow-sm font-semibold text-blue-800 border border-blue-200">{keyword}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div>
                                            <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Bullet Points</label>
                                            <div className="space-y-2">
                                                {[0, 1, 2, 3, 4].map((i) => (
                                                    <div key={i}>
                                                        <label htmlFor={`bullet-${i + 1}`} className="text-sm text-gray-600">Bullet {i + 1}</label>
                                                        <Textarea
                                                            id={`bullet-${i + 1}`}
                                                            value={listing.bullet_points[i] || ''}
                                                            onChange={(e) => {
                                                                const newBullets = [...listing.bullet_points];
                                                                newBullets[i] = e.target.value;
                                                                setListing({ ...listing, bullet_points: newBullets });
                                                            }}
                                                            className="text-base rounded-lg border focus:ring-2 focus:ring-blue-400 px-4 py-2 resize-none min-h-[40px] w-full mt-1"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-6">
                                        <div>
                                            <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Product Title</label>
                                            <Input
                                                value={listing.product_title}
                                                onChange={e => setListing({ ...listing, product_title: e.target.value })}
                                                className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Product Description</label>
                                            <Textarea
                                                value={listing.product_description}
                                                onChange={e => setListing({ ...listing, product_description: e.target.value })}
                                                className="text-base rounded-lg border focus:ring-2 focus:ring-blue-400 px-4 py-2 resize-none min-h-[80px] w-full"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Backend Search Terms</label>
                                            <Input
                                                value={listing.backend_search_terms}
                                                onChange={e => setListing({ ...listing, backend_search_terms: e.target.value })}
                                                className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full"
                                            />
                                        </div>
                                        <ValidationScorecard
                                            title={listing.product_title}
                                            bulletPoints={listing.bullet_points || []}
                                            description={listing.product_description || ''}
                                            imageUrl={generatedImages[0] || ''}
                                        />
                                    </div>
                                </div>
                            )}
                            
                            {activeTab === 'amazon' && (
                                <div className="w-full bg-white p-0 md:p-0">
                                    <div className="flex flex-col md:flex-row w-full items-start">
                                        
                                        <div className="flex flex-col items-center md:items-start justify-start md:justify-center md:min-w-[350px] md:max-w-[350px] w-full md:h-[350px] p-4">
                                            {generatedImages.length > 0 && (
                                                <>
                                                    <div className="relative w-full h-[300px] flex items-center justify-center">
                                                        <Carousel>
                                                            <CarouselContent>
                                                                {generatedImages.map((img, idx) => (
                                                                    <CarouselItem key={idx}>
                                                                        <img src={img} alt={`Generated ${idx + 1}`} className="w-full h-[300px] object-contain rounded-xl border bg-white" />
                                                                    </CarouselItem>
                                                                ))}
                                                            </CarouselContent>
                                                            <CarouselPrevious />
                                                            <CarouselNext />
                                                        </Carousel>
                                                    </div>
                                                    
                                                    <div className="flex gap-2 mt-2 justify-center w-full">
                                                        {generatedImages.map((img, idx) => (
                                                            <img
                                                                key={idx}
                                                                src={img}
                                                                alt={`Thumb ${idx + 1}`}
                                                                className="w-12 h-12 object-cover rounded border cursor-pointer"
                                                                onClick={() => {
                                                                    // Move carousel to this image (simulate click)
                                                                    const carousel = document.querySelector('.carousel-content');
                                                                    if (carousel) carousel.scrollTo({ left: idx * carousel.clientWidth, behavior: 'smooth' });
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                        
                                        <div className="flex-1 flex flex-col justify-start p-4 md:p-6 items-start">
                                            <div className="text-lg md:text-xl font-bold text-gray-900 mb-2 mt-0">{listing.product_title}</div>
                                            <ul className="list-disc pl-5 text-sm text-gray-800 space-y-1 mb-3">
                                                {listing.bullet_points.filter(Boolean).map((bp, idx) => (
                                                    <li key={idx}>{bp}</li>
                                                ))}
                                            </ul>
                                            <div
                                                className="prose-sm text-left text-gray-700 max-w-none"
                                                dangerouslySetInnerHTML={{ __html: listing.product_description }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="flex justify-center mt-8 gap-4">
                            <TrackedButton
                                trackingName="save_listing_click"
                                trackingContext={{
                                    section: 'ListingForm'
                                }}
                                onClick={handleSave}
                                disabled={isLoading}
                                className="px-8 py-2 text-base font-semibold rounded-lg shadow transition-all bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 text-white disabled:opacity-60"
                            >
                                {isLoading ? 'Saving...' : 'Save Listing'}
                            </TrackedButton>
                            <TrackedButton
                                trackingName="export_csv_click"
                                trackingContext={{
                                    section: 'ListingForm'
                                }}
                                onClick={exportListing}
                                variant="outline"
                                className="px-8 py-2 text-base font-semibold rounded-lg border-blue-600 text-blue-700 hover:bg-blue-50"
                            >
                                Export CSV
                            </TrackedButton>
                            <TrackedButton
                                trackingName="generate_images_click"
                                trackingContext={{
                                    section: 'ImageGeneration',
                                    listingId: listing._id,
                                    imageAvailable: !!imageUrl
                                }}
                                onClick={handleGenerateImages}
                                disabled={isLoading || !imageUrl || !listing._id}
                                className="px-8 py-2 text-base font-semibold rounded-lg shadow transition-all bg-yellow-500 hover:bg-yellow-600 focus:ring-2 focus:ring-yellow-400 text-white disabled:opacity-60 flex items-center gap-2"
                            >
                                <Zap className="h-5 w-5" />
                                {isLoading ? 'Generating...' : 'Generate Images'}
                            </TrackedButton>
                        </div>
                    </div>
                </motion.div>
            )} */}

            <Dialog open={step === 2 && !!listing} onOpenChange={() => { }}>
                {listing && (
                    <DialogContent
                        className="w-full max-w-full sm:max-w-xl md:max-w-4xl lg:max-w-5xl bg-white rounded-2xl shadow-lg p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto max-h-[90vh]"
                    >
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-1">Enriched Listing</h2>
                                <div className="text-muted-foreground text-xs sm:text-sm uppercase tracking-wide font-semibold mb-4">
                                    Step 2: Review & Save
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="w-full">
                                <div className="flex flex-wrap gap-2 sm:gap-4 mb-4 border-b pb-2">
                                    <button
                                        className={`text-sm sm:text-base font-semibold px-2 sm:px-3 py-1 rounded-t transition-colors ${activeTab === 'structured'
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-muted-foreground hover:bg-muted/40'
                                            }`}
                                        onClick={() => setActiveTab('structured')}
                                    >
                                        Structured Output
                                    </button>
                                    <button
                                        className={`text-sm sm:text-base font-semibold px-2 sm:px-3 py-1 rounded-t transition-colors ${activeTab === 'amazon'
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-muted-foreground hover:bg-muted/40'
                                            }`}
                                        onClick={() => setActiveTab('amazon')}
                                    >
                                        Amazon Preview
                                    </button>
                                </div>

                                {/* Structured Output */}
                                {activeTab === 'structured' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Left Side */}
                                        <div className="space-y-4">
                                            {listing.keywords_list?.length > 0 && (
                                                <div>
                                                    <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">
                                                        Generated Keywords
                                                    </label>
                                                    <div className="flex flex-wrap gap-2 p-2 bg-gray-50 rounded-lg">
                                                        {listing.keywords_list.map((keyword) => (
                                                            <span
                                                                key={keyword}
                                                                className="bg-muted text-xs sm:text-sm px-2 py-1 rounded-full shadow-sm font-semibold text-blue-800 border border-blue-200"
                                                            >
                                                                {keyword}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Bullets */}
                                            <div>
                                                <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">
                                                    Bullet Points
                                                </label>
                                                <div className="space-y-2">
                                                    {[0, 1, 2, 3, 4].map((i) => (
                                                        <div key={i}>
                                                            <label
                                                                htmlFor={`bullet-${i + 1}`}
                                                                className="text-xs sm:text-sm text-gray-600"
                                                            >
                                                                Bullet {i + 1}
                                                            </label>
                                                            <Textarea
                                                                id={`bullet-${i + 1}`}
                                                                value={listing.bullet_points[i] || ''}
                                                                onChange={(e) => {
                                                                    const newBullets = [...listing.bullet_points];
                                                                    newBullets[i] = e.target.value;
                                                                    setListing({ ...listing, bullet_points: newBullets });
                                                                }}
                                                                className="text-sm sm:text-base rounded-lg border focus:ring-2 focus:ring-blue-400 px-3 py-2 resize-none min-h-[40px] w-full mt-1"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Side */}
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">
                                                    Product Title
                                                </label>
                                                <Input
                                                    value={listing.product_title}
                                                    onChange={(e) =>
                                                        setListing({ ...listing, product_title: e.target.value })
                                                    }
                                                    className="h-10 px-3 text-sm sm:text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">
                                                    Product Description
                                                </label>
                                                <Textarea
                                                    value={listing.product_description}
                                                    onChange={(e) =>
                                                        setListing({ ...listing, product_description: e.target.value })
                                                    }
                                                    className="text-sm sm:text-base rounded-lg border focus:ring-2 focus:ring-blue-400 px-3 py-2 resize-none min-h-[80px] w-full"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">
                                                    Backend Search Terms
                                                </label>
                                                <Input
                                                    value={listing.backend_search_terms}
                                                    onChange={(e) =>
                                                        setListing({ ...listing, backend_search_terms: e.target.value })
                                                    }
                                                    className="h-10 px-3 text-sm sm:text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full"
                                                />
                                            </div>
                                            <ValidationScorecard
                                                title={listing.product_title}
                                                bulletPoints={listing.bullet_points || []}
                                                description={listing.product_description || ''}
                                                imageUrl={generatedImages[0] || ''}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Amazon Preview */}
                                {activeTab === 'amazon' && (
                                    <div className="flex flex-col md:flex-row gap-4">
                                        {/* Images */}
                                        <div className="flex flex-col items-center md:items-start w-full md:w-[350px]">
                                            {generatedImages.length > 0 && (
                                                <>
                                                    <div className="relative w-full h-[300px] flex items-center justify-center">
                                                        <Carousel>
                                                            <CarouselContent>
                                                                {generatedImages.map((img, idx) => (
                                                                    <CarouselItem key={idx}>
                                                                        <img
                                                                            src={img}
                                                                            alt={`Generated ${idx + 1}`}
                                                                            className="w-full h-[300px] object-contain rounded-xl border bg-white"
                                                                        />
                                                                    </CarouselItem>
                                                                ))}
                                                            </CarouselContent>
                                                            <CarouselPrevious />
                                                            <CarouselNext />
                                                        </Carousel>
                                                    </div>
                                                    <div className="flex gap-2 mt-2 justify-center w-full">
                                                        {generatedImages.map((img, idx) => (
                                                            <img
                                                                key={idx}
                                                                src={img}
                                                                alt={`Thumb ${idx + 1}`}
                                                                className="w-12 h-12 object-cover rounded border cursor-pointer"
                                                                onClick={() => {
                                                                    const carousel = document.querySelector('.carousel-content');
                                                                    if (carousel)
                                                                        carousel.scrollTo({
                                                                            left: idx * carousel.clientWidth,
                                                                            behavior: 'smooth',
                                                                        });
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 flex flex-col justify-start p-4 items-start">
                                            <div className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2">
                                                {listing.product_title}
                                            </div>
                                            <ul className="list-disc pl-5 text-xs sm:text-sm text-gray-800 space-y-1 mb-3 break-words">
                                                {listing.bullet_points.filter(Boolean).map((bp, idx) => (
                                                    <li key={idx}>{bp}</li>
                                                ))}
                                            </ul>
                                            <div
                                                className="prose-sm text-left text-gray-700 max-w-none break-words"
                                                dangerouslySetInnerHTML={{
                                                    __html: listing.product_description,
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Buttons */}
                            <div className="flex flex-wrap justify-center mt-6 gap-3">
                                <TrackedButton
                                    trackingName="save_listing_click"
                                    trackingContext={{
                                        section: 'ListingForm'
                                    }}
                                    onClick={handleSave}
                                    disabled={isLoading}
                                    className="px-8 py-2 text-base font-semibold rounded-lg shadow transition-all bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 text-white disabled:opacity-60"
                                >
                                    {isLoading ? 'Saving...' : 'Save Listing'}
                                </TrackedButton>
                                <TrackedButton
                                    trackingName="export_csv_click"
                                    trackingContext={{
                                        section: 'ListingForm'
                                    }}
                                    onClick={exportListing}
                                    variant="outline"
                                    className="px-8 py-2 text-base font-semibold rounded-lg border-blue-600 text-blue-700 hover:bg-blue-50"
                                >
                                    Export CSV
                                </TrackedButton>
                                <TrackedButton
                                    trackingName="generate_images_click"
                                    trackingContext={{
                                        section: 'ImageGeneration',
                                        listingId: listing._id,
                                        imageAvailable: !!imageUrl
                                    }}
                                    onClick={handleGenerateImages}
                                    disabled={isLoading || !imageUrl || !listing._id}
                                    className="px-8 py-2 text-base font-semibold rounded-lg shadow transition-all bg-yellow-500 hover:bg-yellow-600 focus:ring-2 focus:ring-yellow-400 text-white disabled:opacity-60 flex items-center gap-2"
                                >
                                    <Zap className="h-5 w-5" />
                                    {isLoading ? 'Generating...' : 'Generate Images'}
                                </TrackedButton>
                            </div>
                        </div>
                    </DialogContent>
                )}
            </Dialog>

            {/* Manual Listings Section (history) */}
            <Card className=''>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center">
                            Previously Edited
                        </CardTitle>
                        <div className="flex flex-wrap gap-4">
                            {/* Stage filter */}
                            <select
                                value={stageFilter}
                                onChange={(e) => setStageFilter(e.target.value)}
                                className="border rounded px-2 py-1 text-sm"
                            >
                                <option value="all">All Stages</option>
                                {stageOptions.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>

                            {/* Date filter */}
                            <select
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
                                className="border rounded px-2 py-1 text-sm"
                            >
                                <option value="all">All Dates</option>
                                <option value="today">Today</option>
                                <option value="last7">Last 7 Days</option>
                                <option value="last30">Last 30 Days</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {filteredSources.length === 0 ? (
                        <p className="text-gray-500">No manual listings found.</p>
                    ) : (
                        <div className="rounded-lg h-120 overflow-scroll">
                            {filteredSources.map((listing) => {
                                const id = listing._id || listing.id;
                                const title = listing.title || listing.product_title || 'Untitled';
                                return (
                                    <div
                                        key={id}
                                        className=" border my-2  rounded-lg"
                                    >
                                        <div className="flex items-center justify-between px-6 py-4 ">
                                            <span className="line-clamp-1">{title}</span>
                                            <TrackedButton
                                                trackingName="view_listing_step"
                                                trackingContext={{
                                                    listingId: listing.id,
                                                    source: listing.source,
                                                    section: 'ListingTable'
                                                }}
                                                onClick={() => {
                                                    {
                                                        handleOpenListingAsStep(listing)
                                                        window.scrollTo({
                                                            top: 3,
                                                            behavior: "smooth"
                                                        });
                                                    }
                                                }}
                                                variant="outline"
                                                size="sm"
                                                className="ml-4"
                                            >
                                                View
                                            </TrackedButton>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card >
            {/* Modal for viewing a manual listing */}
            < Dialog open={!!modalListing} onOpenChange={(open) => !open && setModalListing(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-gray-50">
                    {modalListing && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="mb-2 text-2xl font-bold">{modalListing.title || modalListing.product_title || 'Untitled'}</DialogTitle>
                                <DialogDescription>
                                    <span className="font-semibold">Backend Search Terms:</span> {modalListing.backend_search_terms || 'N/A'}
                                </DialogDescription>

                            </DialogHeader>
                            <div className="mt-4">
                                <div className="mb-4">
                                    <span className="font-semibold">Bullet Points:</span>
                                    <ul className="list-disc ml-6 mt-2 space-y-1">
                                        {(modalListing.bullet_points || []).length > 0 ? (
                                            modalListing.bullet_points.map((bp: string, idx: number) => (
                                                <li key={idx}>{bp}</li>
                                            ))
                                        ) : (
                                            <li className="text-gray-400">No bullet points</li>
                                        )}
                                    </ul>
                                </div>
                                <div className="mb-4">
                                    <span className="font-semibold">Description:</span>
                                    <div className="mt-1 whitespace-pre-line text-gray-800">
                                        {modalListing.description || modalListing.product_description || 'No description'}
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <span className="font-semibold">Keywords:</span>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {(modalListing.keywords_list || []).length > 0 ? (
                                            modalListing.keywords_list.map((kw: string) => (
                                                <span key={kw} className="inline-flex items-center rounded-full border border-yellow-200 bg-yellow-100 px-2.5 py-0.5 text-xs font-semibold text-yellow-800">{kw}</span>
                                            ))
                                        ) : (
                                            <span className="text-gray-400">No keywords</span>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    onClick={() => handleDownloadListing(modalListing)}
                                    className="mt-4"
                                    disabled={isDownloading}
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    {isDownloading ? 'Downloading...' : 'Download Listing as CSV'}
                                </Button>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog >

        </div >
    );
};
