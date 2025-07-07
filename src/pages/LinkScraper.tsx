import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LinkIcon, ArrowLeft } from 'lucide-react';
import ScrapedListingView from '@/components/ScrapedListingView';
import ImprovedListingView from '@/components/ImprovedListingView';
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
  const [showImproved, setShowImproved] = useState(false);
  const [showSingleView, setShowSingleView] = useState(false);
  const [showCarousel, setShowCarousel] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const listingsPerPage = 5;
  const [viewedListings, setViewedListings] = useState<any[]>([]);
  const [enrichLoading, setEnrichLoading] = useState(false);
  const [enrichError, setEnrichError] = useState<string | null>(null);
  const [enrichReady, setEnrichReady] = useState(false);
  const [enrichedData, setEnrichedData] = useState<any>(null);
  const [enrichedId, setEnrichedId] = useState<string | null>(null);

  // Load previously viewed from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('viewedListings');
    if (stored) {
      setViewedListings(JSON.parse(stored));
    }
  }, []);

  // Helper to add a listing to viewed
  const addToViewed = (listing: any) => {
    setViewedListings(prev => {
      // Remove if already exists
      const filtered = prev.filter(l => l._id !== listing._id);
      const updated = [listing, ...filtered].slice(0, 5);
      localStorage.setItem('viewedListings', JSON.stringify(updated));
      return updated;
    });
  };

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
      const result = await listingsApi.scrapeListing(asin); // result.id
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
    if (showImproved) {
      setShowImproved(false);
      setShowCarousel(false);
      setGeneratedImages([]);
      setEnrichedId(null); // Reset enrichedId when going back
    } else if (showSingleView) {
      setShowSingleView(false);
      setSelectedListing(null);
    }
  };

  const handleEnrich = async (listing: any) => {
    setSelectedListing(listing);
    setShowImproved(true);
    setShowCarousel(false);
    setGeneratedImages([]);
    setEnrichLoading(true);
    setEnrichError(null);
    setEnrichReady(false);
    setEnrichedData(null);
    setEnrichedId(null); // Reset enrichedId when starting new enrichment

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
      // POST to enrich
      const result = await listingsApi.addSingleListing(payload);
      setEnrichedId(result.id); // Store the id here
      setEnrichReady(true); // Show the button to fetch enriched listing
      toast({ title: 'Listing enriched!', description: 'Click the button to fetch the enriched listing.' });
    } catch (err: any) {
      setEnrichError(err.message || 'Failed to enrich listing');
      toast({ title: 'Enrich failed', description: err.message || 'Failed to enrich listing', variant: 'destructive' });
    } finally {
      setEnrichLoading(false);
    }
  };

  const handleFetchEnriched = async () => {
    if (!enrichedId) return;
    setEnrichLoading(true);
    setEnrichError(null);
    try {
      const enriched = await listingsApi.getListingById(enrichedId);
      setEnrichedData(Array.isArray(enriched) ? enriched[0] : enriched);
    } catch (err: any) {
      setEnrichError(err.message || 'Still processing, please try again soon.');
    } finally {
      setEnrichLoading(false);
    }
  };

  const handleSave = (images: string[]) => {
    // Save logic here, receives all images if carousel is shown
  };

  const handleDownload = () => {
    // Download logic here
  };

  const handleGenerateImages = () => {
    // Simulate image generation
    setShowCarousel(true);
    setGeneratedImages([
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
      'https://images.unsplash.com/photo-1519125323398-675f0ddb6308',
      'https://images.unsplash.com/photo-1465101046530-73398c7f28ca',
    ]);
  };

  // Show improved listing view for selected listing
  if (showImproved && selectedListing) {
    return (
      <div className="w-full bg-white min-h-[80vh] flex flex-col px-0 md:px-8 py-8">
        <div className="mb-4">
          <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </div>
        {enrichLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh]">
            <span className="text-lg font-semibold mb-2">Processing...</span>
            <span className="text-gray-500">Please wait...</span>
          </div>
        ) : enrichError ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-red-600">
            <span className="text-lg font-semibold mb-2">{enrichError}</span>
            {enrichReady && (
              <Button onClick={handleFetchEnriched} className="mt-4">Click here for enriched listing</Button>
            )}
          </div>
        ) : enrichedData ? (
          <ImprovedListingView
            enrichedTitle={enrichedData.title || enrichedData.product_title || 'Untitled'}
            enrichedBullets={enrichedData.bullet_points || []}
            enrichedDescription={enrichedData.description || enrichedData.product_description || ''}
            enrichedImage={enrichedData.image_url || ''}
            onSave={handleSave}
            onDownload={handleDownload}
            onGenerateImages={handleGenerateImages}
            showCarousel={showCarousel}
            generatedImages={generatedImages}
          />
        ) : enrichReady ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh]">
            <span className="text-lg font-semibold mb-2">Processing... (This may take a moment)</span>
            <Button onClick={handleFetchEnriched} className="mt-4">Click here for enriched listing</Button>
          </div>
        ) : null}
      </div>
    );
  }

  // Show single scraped listing view after fetch
  if (showSingleView && selectedListing) {
    return (
      <div className="w-full bg-white min-h-[80vh] flex flex-col px-0 md:px-8 py-8">
        <div className="mb-4">
          <Button variant="ghost" size="sm" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </div>
        <ScrapedListingView
          title={selectedListing.title}
          bullet_points={selectedListing.bullet_points || []}
          description={selectedListing.description || ''}
          image_url={selectedListing.image_url || ''}
          onEnrich={() => handleEnrich(selectedListing)}
        />
      </div>
    );
  }

  // Main screen: input + all scraped listings
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <Card className="w-full max-w-2xl mb-8">
        <CardHeader className="flex flex-row items-center gap-2">
          <LinkIcon className="w-6 h-6 text-primary" />
          <CardTitle>Amazon Link Scraper</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Paste a public Amazon product URL to view and enrich the listing
          </p>
          <div className="flex gap-2 mb-2">
            <Input
              type="url"
              placeholder="https://www.amazon.com/dp/B000000000"
              value={url}
              onChange={e => { setUrl(e.target.value); setError(''); }}
              onPaste={handlePaste}
              className="flex-1"
              autoFocus
            />
            <Button onClick={handleFetch} disabled={loading || !url}>
              {loading ? 'Processing...' : 'Fetch Listing'}
            </Button>
          </div>
          {error && <div className="text-red-600 text-sm mt-1">{error}</div>}
        </CardContent>
      </Card>
      <div className="w-full max-w-4xl flex flex-col gap-4">
        {/* Previously Viewed Heading Only */}
        <div className="mb-2">
          <div className="font-semibold text-sm text-gray-500">Previously Viewed</div>
        </div>
        {/* All Listings Section */}
        {loading && <div className="text-center text-lg">Loading listings...</div>}
        {!loading && scrapedListings.length === 0 && (
          <div className="text-center text-muted-foreground">No scraped listings found.</div>
        )}
        {!loading && paginatedListings.map(listing => (
          <div key={listing._id} className="mb-2 flex items-center justify-between border rounded px-4 py-2 bg-white shadow-sm">
            <span className="font-medium text-base text-gray-700 truncate max-w-[70vw]">{listing.title}</span>
            <Button onClick={() => { setSelectedListing(listing); setShowSingleView(true); addToViewed(listing); }} size="sm" variant="outline">
              View
            </Button>
          </div>
        ))}
        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-2">
            <Button size="sm" variant="ghost" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
              Previous
            </Button>
            <span className="text-xs text-gray-500">Page {currentPage} of {totalPages}</span>
            <Button size="sm" variant="ghost" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkScraper; 