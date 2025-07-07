
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LinkIcon, ArrowLeft, Sparkles } from 'lucide-react';
import ScrapedListingView from '@/components/ScrapedListingView';
import ListingComparison from '@/components/ListingComparison';
import LoadingAnimation from '@/components/LoadingAnimation';
import ValidationScorecard from '@/components/ValidationScorecard';
import { listingsApi } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';

// Utility to extract ASIN from Amazon URL
function extractASIN(url: string): string | null {
  const match = url.match(/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
  return match ? match[1] : null;
}

const LinkScraper: React.FC = () => {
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
    setLoading(true);
    setError('');
    try {
      const res = await listingsApi.getAllScrapedListings();
      setScrapedListings(res.data || []);
    } catch (err: any) {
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
      const result = await listingsApi.scrapeListing(asin);
      const listingRes = await listingsApi.getScrapedListing(result.id);
      setSelectedListing(listingRes.data);
      setShowSingleView(true);
      setUrl('');
    } catch (err: any) {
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
    setSelectedListing(listing);
    setEnrichLoading(true);
    setEnrichError(null);
    setEnrichReady(false);
    setEnrichedData(null);
    setEnrichedId(null);

    // Compose description: bullet_points + specs + description
    const bulletPointsText = (listing.bullet_points || []).join('\n');
    const specsText = listing.specs
      ? Object.entries(listing.specs)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n')
      : '';
    const fullDescription = [bulletPointsText, specsText, listing.description || '']
      .filter(Boolean)
      .join('\n');

    // Prepare payload
    const payload = {
      title: listing.title,
      bullet_points: listing.bullet_points,
      description: fullDescription,
      specs: listing.specs,
      image_url: listing.image_url,
    };

    try {
      const result = await listingsApi.addSingleListing(payload);
      setEnrichedId(result.id);
      setEnrichReady(true);
      toast({ title: 'Listing enriched!', description: 'Fetching your enhanced listing...' });
      
      // Auto-fetch the enriched listing
      setTimeout(() => {
        handleFetchEnriched(result.id);
      }, 2000);
    } catch (err: any) {
      setEnrichError(err.message || 'Failed to enrich listing');
      toast({ title: 'Enrich failed', description: err.message || 'Failed to enrich listing', variant: 'destructive' });
    } finally {
      setEnrichLoading(false);
    }
  };

  const handleFetchEnriched = async (id?: string) => {
    const targetId = id || enrichedId;
    if (!targetId) return;
    
    try {
      const enriched = await listingsApi.getListingById(targetId);
      const enrichedListing = Array.isArray(enriched) ? enriched[0] : enriched;
      setEnrichedData(enrichedListing);
      setShowComparison(true);
    } catch (err: any) {
      setEnrichError(err.message || 'Still processing, please try again soon.');
    }
  };

  // Show comparison view
  if (showComparison && selectedListing && enrichedData) {
    return (
      <div className="w-full bg-gradient-to-br from-purple-50 to-blue-50 min-h-[80vh] flex flex-col px-4 md:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Listings
          </Button>
        </div>
        
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            ✨ Listing Transformation
          </h1>
          <p className="text-gray-600">See how AI enhanced your Amazon listing</p>
        </div>

        <ListingComparison
          originalTitle={selectedListing.title}
          originalBullets={selectedListing.bullet_points || []}
          originalDescription={selectedListing.description || ''}
          originalImage={selectedListing.image_url || ''}
          improvedTitle={enrichedData.title || enrichedData.product_title || 'Enhanced Title'}
          improvedBullets={enrichedData.bullet_points || []}
          improvedDescription={enrichedData.description || enrichedData.product_description || ''}
          improvedImage={enrichedData.image_url || selectedListing.image_url || ''}
        />
      </div>
    );
  }

  // Show single scraped listing view with validation
  if (showSingleView && selectedListing) {
    return (
      <div className="w-full bg-white min-h-[80vh] flex flex-col px-4 md:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Listings
          </Button>
        </div>

        {/* Floating Enrich Button */}
        <div className="fixed bottom-8 right-8 z-50">
          <Button
            onClick={() => handleEnrich(selectedListing)}
            disabled={enrichLoading}
            size="lg"
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6 py-3"
          >
            {enrichLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Enhancing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                🔁 Improve Listing
              </>
            )}
          </Button>
        </div>

        {enrichLoading ? (
          <LoadingAnimation message="🧠 Enhancing your listing with AI magic…" />
        ) : enrichError ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-red-600">
            <span className="text-lg font-semibold mb-2">{enrichError}</span>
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
                title={selectedListing.title}
                bullet_points={selectedListing.bullet_points || []}
                description={selectedListing.description || ''}
                image_url={selectedListing.image_url || ''}
              />
            </div>
            <div className="lg:col-span-1">
              <ValidationScorecard
                title={selectedListing.title}
                bulletPoints={selectedListing.bullet_points || []}
                description={selectedListing.description || ''}
                imageUrl={selectedListing.image_url || ''}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Main screen: Enhanced input + listings
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Enhanced Input Section */}
      <Card className="w-full max-w-3xl mb-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full">
              <LinkIcon className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Amazon Listing Enhancer
            </CardTitle>
          </div>
          <p className="text-gray-600 text-lg">
            Transform your Amazon listings with AI-powered optimization
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 font-medium text-center">
              📋 Paste a public Amazon product URL to view and enrich the listing
            </p>
          </div>
          
          <div className="flex gap-3">
            <Input
              type="url"
              placeholder="https://www.amazon.com/dp/B000000000"
              value={url}
              onChange={e => { setUrl(e.target.value); setError(''); }}
              onPaste={handlePaste}
              className="flex-1 h-12 text-lg border-2 focus:border-purple-400 transition-colors"
              autoFocus
            />
            <Button 
              onClick={handleFetch} 
              disabled={loading || !url}
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Fetch & Analyze
                </>
              )}
            </Button>
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="text-red-600 text-sm font-medium">{error}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Listings Section */}
      <div className="w-full max-w-5xl space-y-4">
        {loading && (
          <div className="text-center text-xl font-semibold text-purple-700">
            <div className="animate-pulse">🔍 Loading your listings...</div>
          </div>
        )}
        
        {!loading && scrapedListings.length === 0 && (
          <Card className="text-center py-12 bg-white/50 backdrop-blur-sm">
            <div className="text-gray-500 text-lg mb-2">No scraped listings found</div>
            <div className="text-sm text-gray-400">Start by pasting an Amazon URL above!</div>
          </Card>
        )}
        
        {!loading && paginatedListings.map(listing => (
          <Card key={listing._id} className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {listing.image_url && (
                  <img
                    src={listing.image_url}
                    alt=""
                    className="w-16 h-16 object-contain rounded border bg-gray-50 flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg text-gray-800 truncate mb-1">
                    {listing.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>{listing.bullet_points?.length || 0} bullet points</span>
                    <span>•</span>
                    <span>{listing.description?.length || 0} chars description</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => { 
                  setSelectedListing(listing); 
                  setShowSingleView(true); 
                }} 
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white ml-4"
              >
                Analyze & Enhance
              </Button>
            </div>
          </Card>
        ))}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
              disabled={currentPage === 1}
              className="bg-white/80"
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600 bg-white/80 px-3 py-2 rounded">
              Page {currentPage} of {totalPages}
            </span>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
              disabled={currentPage === totalPages}
              className="bg-white/80"
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkScraper;
