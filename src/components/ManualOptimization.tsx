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
import TextareaAutosize from 'react-textarea-autosize';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Listing {
  _id: string;
  product_title: string;
  product_description: string;
  bullet_points: string[];
  backend_search_terms: string;
  keywords_list: string[];
  processing?: boolean;
}

export const ManualOptimization = () => {
  const [step, setStep] = useState(1);
  const [productTitle, setProductTitle] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [listingId, setListingId] = useState<string | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [manualListings, setManualListings] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalListing, setModalListing] = useState<any | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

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
      toast({
        title: 'Missing information',
        description: 'Please provide both product title and description.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    try {
      // Build the request body as specified
      const requestBody = {
        sku: null, // or you can add a SKU field if you want to collect it from the user
        asin: null, // or you can add an ASIN field if you want to collect it from the user
        title: productTitle,
        description: productDescription,
        raw_csv_source: null,
      };
      const response = await listingsApi.addSingleListing(requestBody);
      setListingId(response.id);
      setStep(2);
      toast({ title: 'Listing submitted!', description: response.message });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Fetch enriched listing and show keywords
  const fetchEnrichedListing = async () => {
    if (!listingId) return;
    setIsLoading(true);
    try {
      const data = await listingsApi.getListingById(listingId);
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
      setStep(3);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Save updated listing
  const handleSave = async () => {
    if (!listingId || !listing) return;
    setIsLoading(true);
    try {
      // Format bullet points as individual fields
      const bulletPointsData: any = {};
      listing.bullet_points.forEach((bullet, index) => {
        bulletPointsData[`bullet_point${index + 1}`] = bullet;
      });

      const updateData = {
        product_title: listing.product_title,
        product_description: listing.product_description,
        ...bulletPointsData,
      };

      await listingsApi.updateListing(listingId, updateData);
      toast({ title: 'Listing saved!', description: 'Your optimized listing has been saved successfully.' });
    } catch (error: any) {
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
      ...[0,1,2,3,4].map(i => `Bullet ${i+1},"${listing.bullet_points[i] || ''}"`),
      `Description,"${listing.product_description}"`,
      `Backend Terms,"${listing.backend_search_terms}"`
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manual-listing.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Download a single listing as CSV
  const handleDownloadListing = async (listingId: string) => {
    setIsDownloading(true);
    try {
      const blob = await listingsApi.downloadCsvById(listingId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `manual-listing-${listingId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 space-y-6">
      {/* Step 1: Product Input */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Product Information</CardTitle>
            <CardDescription>
              Provide your product details to generate an enriched listing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Product Title</Label>
              <Input
                id="title"
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
                placeholder="Enter your current product title..."
              />
            </div>
            <div>
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="Describe your product features, benefits, and use cases..."
                rows={4}
              />
            </div>
            <Button onClick={handleEnrich} disabled={isLoading} className="px-6 py-2 mt-2">
              {isLoading ? 'Submitting...' : 'Enrich'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Manual Listings Section */}
      <div>
        <h2 className="text-xl font-semibold mt-8 mb-4">Manual Listings</h2>
        {manualListings.length === 0 ? (
          <p className="text-gray-500">No manual listings found.</p>
        ) : (
          <div className="divide-y rounded-lg border bg-white shadow-sm">
            {manualListings.map((listing) => {
              const id = listing._id || listing.id;
              const title = listing.title || listing.product_title || 'Untitled';
              const description = listing.description || listing.product_description || 'No description';
              const bullets = listing.bullet_points || [];
              const backendTerms = listing.backend_search_terms || '';
              const keywords = listing.keywords_list || [];
              return (
                <div
                  key={id}
                  className="flex flex-col transition-colors duration-150 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between px-6 py-4">
                    <span className="font-medium text-base text-gray-900 truncate max-w-[70%]">{title}</span>
                    <Button
                      variant={'outline'}
                      size="sm"
                      onClick={() => setModalListing(listing)}
                      className="ml-4"
                    >
                      View
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal for viewing a manual listing */}
      <Dialog open={!!modalListing} onOpenChange={(open) => !open && setModalListing(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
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
                  onClick={() => handleDownloadListing(modalListing._id || modalListing.id)}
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
      </Dialog>

      {/* Step 2: Show keywords only with Show Keywords button */}
      {step === 2 && listingId && (
        <Card>
          <CardHeader>
            <CardTitle>Enrichment in Progress</CardTitle>
            <CardDescription>
              Click below to fetch enriched keywords and listing fields
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Button onClick={fetchEnrichedListing} disabled={isLoading} className="w-full">
              {isLoading ? 'Fetching...' : 'Show Keywords'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Show keywords, enriched fields, allow editing */}
      {step === 3 && listing && (
        <Card>
          <CardHeader>
            <CardTitle>Enriched Listing</CardTitle>
            <CardDescription>
              Review and edit your AI-optimized listing before saving
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Show keywords */}
            {listing.keywords_list && listing.keywords_list.length > 0 && (
              <div>
                <Label>Generated Keywords</Label>
                <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-lg justify-center">
                  {listing.keywords_list.map((keyword) => (
                    <Badge key={keyword} className="text-base px-4 py-2 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <div>
              <Label htmlFor="gen-title">Optimized Title</Label>
              <Textarea
                id="gen-title"
                value={listing.product_title}
                onChange={(e) => setListing({ ...listing, product_title: e.target.value })}
                rows={2}
              />
            </div>
            <div>
              <Label>Bullet Points</Label>
              <div className="space-y-2">
                {[0,1,2,3,4].map((i) => (
                  <div key={i}>
                    <Label htmlFor={`bullet-${i+1}`} className="text-sm text-gray-600">
                      Bullet {i+1}
                    </Label>
                    <Textarea
                      id={`bullet-${i+1}`}
                      value={listing.bullet_points[i] || ''}
                      onChange={(e) => {
                        const newBullets = [...listing.bullet_points];
                        newBullets[i] = e.target.value;
                        setListing({ ...listing, bullet_points: newBullets });
                      }}
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="gen-description">Product Description</Label>
              <TextareaAutosize
                id="gen-description"
                value={listing.product_description}
                onChange={(e) => setListing({ ...listing, product_description: e.target.value })}
                minRows={3}
                className="w-full p-2 border rounded resize-none"
              />
            </div>
            <div>
              <Label htmlFor="backend-terms">Backend Search Terms</Label>
              <Textarea
                id="backend-terms"
                value={listing.backend_search_terms}
                onChange={(e) => setListing({ ...listing, backend_search_terms: e.target.value })}
                rows={2}
              />
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button onClick={handleSave} className="flex items-center space-x-2" disabled={isLoading}>
                <Save className="h-4 w-4" />
                <span>Save Listing</span>
              </Button>
              <Button onClick={async () => {
                if (!listingId) return;
                try {
                  const blob = await listingsApi.downloadCsvById(listingId);
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `enriched-listing-${listingId}.csv`;
                  a.click();
                  window.URL.revokeObjectURL(url);
                } catch (error: any) {
                  toast({ title: 'Error', description: error.message, variant: 'destructive' });
                }
              }} variant="outline" className="flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Download</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
