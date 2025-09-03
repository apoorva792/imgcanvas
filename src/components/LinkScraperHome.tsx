
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LinkIcon, ArrowLeft } from 'lucide-react';
import ScrapedListingView from '@/components/ScrapedListingView';
import ListingComparison from '@/components/ListingComparison';
import LoadingAnimation from '@/components/LoadingAnimation';
import ValidationScorecard from '@/components/ValidationScorecard';
import { listingsApi } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { TrackedButton, trackError } from '@/components/ButtonTracker';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogOverlay } from '@radix-ui/react-dialog';
import HomePageScrapedResult from './HomePageScrapedResult'

// Utility to extract ASIN from Amazon URL
function extractASIN(url: string): string | null {
    const match = url.match(/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    return match ? match[1] : null;
}

const LinkScraperForHome: React.FC = () => {
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [scrapedListings, setScrapedListings] = useState<any[]>([]);
    const [selectedListing, setSelectedListing] = useState<any | null>(null);
    const [showComparison, setShowComparison] = useState(false);
    const [showSingleView, setShowSingleView] = useState(false);
    const { toast } = useToast();
    const [currentPage, setCurrentPage] = useState(1);
    const listingsPerPage = 5;
    const [enrichLoading, setEnrichLoading] = useState(false);
    const [enrichError, setEnrichError] = useState<string | null>(null);
    const [enrichReady, setEnrichReady] = useState(false);
    const [enrichedData, setEnrichedData] = useState<any>(null);
    const [enrichedId, setEnrichedId] = useState<string | null>(null);
    const [externalLoading, setExternalLoading] = useState(false);

    const { user } = useAuth();
    // Sort listings by created_at descending (if available)
    const sortedListings = [...scrapedListings].sort((a, b) => {
        if (a.created_at && b.created_at) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return 0;
    });
    const totalPages = Math.ceil(sortedListings.length / listingsPerPage);
    const paginatedListings = sortedListings.slice(
        (currentPage - 1) * listingsPerPage,
        currentPage * listingsPerPage
    );

    // Fetch all scraped listings on mount
    useEffect(() => {
        fetchAllScrapedListings();
    }, []);

    const fetchAllScrapedListings = async () => {
        if (!user) {
            return
        }
        setLoading(true);
        setError('');
        try {
            const res = await listingsApi.getAllScrapedListings();
            setScrapedListings(res.data || []);
        } catch (err: any) {
            trackError(err, { location: 'fetchAllScrapedListings', type: 'Amazon Scraper' });
            setError('Failed to fetch scraped listings: ' + (err.message || 'Unknown error'));
        }
        setLoading(false);
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const pasted = e.clipboardData.getData('Text');
        setUrl(pasted);
        setError('');
    };

    const handleFetch = async () => {
        setError('');
        const asin = extractASIN(url);
        if (!asin) {
            setError('Could not extract ASIN from the provided URL.');
            return;
        }
        setLoading(true);
        try {
            // const result = await listingsApi.scrapeListing(asin);
            const listingRes = await listingsApi.scrapeListingForHome(asin)
            setSelectedListing(listingRes);
            setShowSingleView(true);
            setUrl('');
        } catch (err: any) {
            trackError(err, { location: 'handleFetch', type: 'Amazon Scraper' });
            setError('Scraping failed: ' + (err.message || 'Unknown error'));
        }
        setLoading(false);
    };

    const handleBack = () => {
        if (showComparison) {
            setShowComparison(false);
            setEnrichedData(null);
            setEnrichedId(null);
        } else if (showSingleView) {
            setShowSingleView(false);
            setSelectedListing(null);
        }
    };

    const handleEnrich = async (listing: any) => {
        setSelectedListing({
            ...listing,
            bullet_points: listing.bullet_points || listing.bullets || listing.bulletPoints || [],
        });
        setEnrichLoading(true);
        setEnrichError(null);
        setEnrichReady(false);
        setEnrichedData(null);
        setEnrichedId(null);

        // Compose description: about the item + features
        const fullDescription = [listing.about_this_item, listing.features]
            .filter(Boolean)
            .join('\n');

        // Prepare payload
        const payload = {
            product_title: listing.product_title,
            product_description: fullDescription
        };

        try {
            console.log(payload)
            const result = await listingsApi.addSingleGuestListing(payload);

            setEnrichedData(result);
            setShowComparison(true);

            // setEnrichedId(result.id);
            toast({ title: 'Listing enriched successfully', description: 'Fetching enhanced listing...' });
            // Immediately show comparison view after enrichment
            // handleFetchEnriched(result.id);
        } catch (err: any) {
            trackError(err, { location: 'handleEnrich', type: 'Amazon Scraper' });
            setEnrichError(err.message || 'Failed to enrich listing');
            toast({ title: 'Enhancement failed', description: err.message || 'Failed to enrich listing', variant: 'destructive' });
        } finally {
            setEnrichLoading(false);
        }
    };

    const handleFetchEnriched = async (id?: string) => {
        const targetId = id || enrichedId;
        if (!targetId) return;
        try {
            // Only setShowComparison here, do not setEnrichedData
            setShowComparison(true);
        } catch (err: any) {
            setEnrichError(err.message || 'Still processing, please try again soon.');
        }
    };

    // Fetch improved listing from external endpoint when comparison view is triggered
    useEffect(() => {
        const fetchImprovedListing = async () => {
            if (showComparison && enrichedId) {
                setExternalLoading(true);
                try {
                    const token = sessionStorage.getItem('access_token');
                    const response = await axios.get(
                        `https://dk2uo2upmi.execute-api.ap-southeast-2.amazonaws.com/dev/listings/get_listings/${enrichedId}`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                                'Content-Type': 'application/json',
                            },
                        }
                    );
                    const improved = response.data;
                    setEnrichedData({
                        ...improved,
                        bullet_points: Array.isArray(improved.bullet_points) ? improved.bullet_points : [],
                    });
                } catch (err) {
                    trackError(err, { location: 'fetchimporvedListing', type: 'Amazon Scraper' });
                    setEnrichError('Failed to fetch improved listing from external endpoint.');
                } finally {
                    setExternalLoading(false);
                }
            }
        };
        fetchImprovedListing();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showComparison, enrichedId]);

    // Show comparison view
    // if (showComparison && selectedListing) {
    //     if (externalLoading || !enrichedData) {
    //         return (
    //             <div className="w-full bg-background min-h-screen px-4 md:px-8 py-6 flex items-center justify-center">
    //                 <LoadingAnimation message="Loading enhanced listing..." />
    //             </div>
    //         );
    //     }
    //     return (
    //         <div className="w-full bg-background min-h-screen px-4 md:px-8 py-6">
    //             <div className="mb-6">
    //                 <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
    //                     <ArrowLeft className="w-4 h-4" />
    //                     Back to Listings
    //                 </Button>
    //             </div>
    //             <div className="mb-8">
    //                 <h1 className="text-2xl font-semibold text-foreground mb-2">
    //                     Listing Enhancement Results
    //                 </h1>
    //                 <p className="text-muted-foreground">Compare your original listing with the AI-enhanced version</p>
    //             </div>
    //             <ListingComparison
    //                 originalTitle={selectedListing.product_title}
    //                 originalBullets={selectedListing.bullet_points || []}
    //                 originalDescription={selectedListing.product_description || ''}
    //                 originalImage={selectedListing.images[0] || ''}
    //                 improvedTitle={enrichedData.product_title || ''}
    //                 improvedBullets={enrichedData.bullet_points || []}
    //                 improvedDescription={enrichedData.product_description || ''}
    //                 improvedImage={enrichedData.image_url || selectedListing.images[0] || ''}
    //             />
    //         </div>
    //     );
    // }

    // Show single scraped listing view with validation
    // if (showSingleView && selectedListing) {
    //     return (

    //     );
    // }

    // Main screen: Input + listings
    return (
        <div className="w-full bg-background h-135 px-4 md:px-8 py-6">
            {/* Input Section */}
            <Card className="w-full max-w-4xl mx-auto mb-8 bg-white">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <LinkIcon className="w-6 h-6 text-[#ee8243]" />
                        <CardTitle className="text-xl font-semibold">
                            Amazon Listing Analyzer
                        </CardTitle>
                    </div>
                    {/* <p className="text-muted-foreground">
            Analyze and optimize your Amazon product listings
          </p> */}
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* <div className="bg-muted/50 border rounded-lg p-4 mb-6">
            <p className="text-sm text-muted-foreground text-center">
              Paste a public Amazon product URL to analyze and enhance the listing
            </p>
          </div> */}

                    <div className="flex items-center bg-muted/50 rounded-full shadow-sm border border-border  transition-all duration-200 overflow-hidden">
                        <span className="pl-4 text-[#ee8243]">
                            <LinkIcon className="w-5 h-5" />
                        </span>
                        <Input
                            type="url"
                            placeholder="https://www.amazon.com/dp/B08XYZ890"
                            value={url}
                            onChange={(e) => { setUrl(e.target.value); setError(''); }}
                            onPaste={handlePaste}
                            className="flex-1 bg-transparent outline-none border-none focus:outline-none focus:ring-0 px-3 py-3 text-foreground placeholder:text-muted-foreground text-sm"
                        />
                        <TrackedButton
                            trackingName="analyze_listing_click"
                            trackingContext={{
                                section: 'AnalyzerForm',
                                inputUrl: url || 'empty'
                            }}
                            onClick={handleFetch}
                            disabled={loading || !url}
                            className="h-full bg-[#ee8243] text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 bg-[#ee8243] border-t-transparent rounded-full animate-spin"></div>
                                    Analyzing...
                                </div>
                            ) : (
                                "Analyze"
                            )}
                        </TrackedButton>
                        {/* <button
              onClick={handleFetch}
              disabled={loading || !url}
              className="bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >

            </button> */}
                    </div>

                    {/* Microcopy */}
                    {/* <p className="mt-2 text-xs text-muted-foreground text-center">
            Our AI will scan your listing, highlight issues, and suggest improvements in seconds.
          </p> */}

                    {/* Error message */}
                    {error && (
                        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 mt-3">
                            <div className="text-destructive text-sm">{error}</div>
                        </div>
                    )}
                    {/* Info Section Below Input */}
                    <div className="grid sm:grid-cols-3 gap-6 mt-8 text-center">
                        <div className="flex flex-col items-center">
                            <div className="bg-primary/10 p-3 rounded-full mb-3">
                                <LinkIcon className="w-6 h-6 text-[#ee8243]" />
                            </div>
                            <h3 className="font-medium text-foreground">Step 1: Paste Link</h3>
                            <p className="text-sm text-muted-foreground">
                                Add your Amazon product URL to start the analysis.
                            </p>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="bg-primary/10 p-3 rounded-full mb-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#ee8243]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7l6 6-6 6M21 7l-6 6 6 6" />
                                </svg>
                            </div>
                            <h3 className="font-medium text-foreground">Step 2: AI Analysis</h3>
                            <p className="text-sm text-muted-foreground">
                                We break down your title, bullets, and description for weaknesses.
                            </p>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="bg-primary/10 p-3 rounded-full mb-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#ee8243]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="font-medium text-foreground">Step 3: Optimize</h3>
                            <p className="text-sm text-muted-foreground">
                                Get AI-powered suggestions to improve ranking and conversions.
                            </p>
                        </div>
                    </div>

                    {showSingleView && selectedListing && (
                        // Modal Overlay
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                            <div className="relative w-full max-w-7xl max-h-[90vh] bg-white rounded-lg shadow-xl overflow-y-auto p-8">
                                <div className="w-full min-h-screen px-4 md:px-8 py-6 bg-white rounded-lg">
                                    <div className="mb-6">
                                        <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
                                            <ArrowLeft className="w-4 h-4" />
                                            Back to Listings
                                        </Button>
                                    </div>

                                    {enrichLoading ? (
                                        <LoadingAnimation message="Analyzing and enhancing your listing..." />
                                    ) : enrichError ? (
                                        <div className="flex flex-col items-center justify-center min-h-[40vh] text-destructive">
                                            <span className="text-lg font-medium mb-2">{enrichError}</span>
                                            {enrichReady && (
                                                <Button onClick={() => handleFetchEnriched()} className="mt-4">
                                                    Try Fetching Again
                                                </Button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="grid lg:grid-cols-3 gap-6">
                                            <div className="lg:col-span-2">
                                                <ScrapedListingView
                                                    title={selectedListing.product_title}
                                                    bullet_points={selectedListing.bullet_points || []}
                                                    description={selectedListing.product_description || ''}
                                                    image_url={selectedListing.images[0] || ''}
                                                    onEnrich={() => handleEnrich(selectedListing)}
                                                />
                                            </div>
                                            <div className="lg:col-span-1">
                                                <ValidationScorecard
                                                    title={selectedListing.product_title}
                                                    bulletPoints={selectedListing.bullet_points || []}
                                                    description={selectedListing.product_description || ''}
                                                    imageUrl={selectedListing.images[0] || ''}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {/* Optional: Close Button */}
                                <button
                                    onClick={handleBack}
                                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl"
                                    aria-label="Close Modal"
                                >
                                    &times;
                                </button>
                            </div>
                        </div>
                    )}

                    {showComparison && selectedListing && (
                        // Modal Overlay
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                            {/* Modal Container */}
                            <div className="relative w-full max-w-7xl max-h-[90vh] bg-white rounded-lg shadow-xl overflow-y-auto p-8">
                                {externalLoading || !enrichedData ? (
                                    <div className="w-full flex items-center justify-center">
                                        <LoadingAnimation message="Loading enhanced listing..." />
                                    </div>
                                ) : (
                                    <>
                                        <div className="mb-6">
                                            <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
                                                <ArrowLeft className="w-4 h-4" />
                                                Back to Listings
                                            </Button>
                                        </div>
                                        <div className="mb-8">
                                            <h1 className="text-2xl font-semibold text-foreground mb-2">
                                                Listing Enhancement Results
                                            </h1>
                                            <p className="text-muted-foreground">Compare your original listing with the AI-enhanced version</p>
                                        </div>
                                        <ListingComparison
                                            originalTitle={selectedListing.product_title}
                                            originalBullets={selectedListing.bullet_points || []}
                                            originalDescription={selectedListing.product_description || ''}
                                            originalImage={selectedListing.images[0] || ''}
                                            improvedTitle={enrichedData.product_title || ''}
                                            improvedBullets={enrichedData.bullet_points || []}
                                            improvedDescription={enrichedData.product_description || ''}
                                            improvedImage={enrichedData.image_url || selectedListing.images[0] || ''}
                                        />
                                    </>
                                )}
                                {/* Optional Close Button */}
                                <button
                                    onClick={handleBack}
                                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl"
                                    aria-label="Close Modal"
                                >
                                    &times;
                                </button>
                            </div>
                        </div>
                    )}



                </CardContent>
            </Card>
            {/* Listings Section removed as per request */}
        </div>
    );
};

export default LinkScraperForHome;
