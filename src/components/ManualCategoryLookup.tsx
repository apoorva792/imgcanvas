import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Save, Download, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { categoryApi } from '@/lib/api';
import { generateAListerFilename } from '@/lib/utils';
import { motion } from 'framer-motion';

interface CategoryListing {
  _id: string;
  item_name: string;
  sku?: string;
  hsn_code: string;
  base_category: string;
  subcategory: string;
  browse_node?: string;
  processing?: boolean;
}

export const ManualCategoryLookup = () => {
  const [step, setStep] = useState(1);
  const [productTitle, setProductTitle] = useState('');
  const [sku, setSku] = useState('');
  const [listingId, setListingId] = useState<any | null>(null);
  const [listing, setListing] = useState<CategoryListing | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [manualListings, setManualListings] = useState<any[]>([]);
  const [visibleManualCount, setVisibleManualCount] = useState(5);

  // Fetch manual listings on mount
  useEffect(() => {
    const fetchManualListings = async () => {
      try {
        const res = await categoryApi.getManualListings();
        setManualListings(res.listings || res);
      } catch (e) {
        // Optionally handle error
      }
    };
    fetchManualListings();
  }, []);

  // Step 1: Submit title to backend for category lookup
  const handleLookup = async () => {
    if (!productTitle.trim()) {
      toast({ title: 'Error', description: 'Please fill in the product title', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const requestBody = {
        sku: sku.trim() || null,
        item_name: productTitle,
      };
      const response = await categoryApi.addSingleListing(requestBody);
      
      setListingId(response.id);
      
      // Get the enriched data
      const enriched = await categoryApi.getListingById(response.id);
      
      setListing(enriched);
      setStep(2);
      toast({ title: 'Category lookup completed!', description: response.message });
    } catch (error: any) {
      console.error('Lookup error:', error);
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
  const handleSave = async () => {
    if (!listingId) {
      console.log("missing the listing ID")
      return;
    } else if (!listing) {
      console.log("missing Listing data")
      return;
    }
    setIsLoading(true);
    try {
      const updateData = {
        item_name: listing.item_name,
        sku: listing.sku,
        hsn_code: listing.hsn_code,
        base_category: listing.base_category,
        subcategory: listing.subcategory,
        browse_node: listing.browse_node,
      };
      console.log('Saving category listing with ID:', listingId);
      console.log('Update data being sent:', updateData);

      await categoryApi.updateListing(listingId, updateData);
      
      toast({ title: 'Category listing saved!', description: 'Your category classification has been saved successfully.' });
    } catch (error: any) {
      console.error('Save error:', error);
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
      `Item Name,"${listing.item_name}"`,
      `SKU,"${listing.sku || ''}"`,
      `HSN Code,"${listing.hsn_code}"`,
      `Base Category,"${listing.base_category}"`,
      `Subcategory,"${listing.subcategory}"`,
      `Browse Node,"${listing.browse_node || ''}"`
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
          a.download = generateAListerFilename('category-listing');
    a.click();
    window.URL.revokeObjectURL(url);
  };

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

  return (
    <div className="max-w-5xl mx-auto px-2 md:px-0 py-12">
      {/* Stepper */}
      <div className="flex flex-col items-center justify-center mb-12">
        <div className="flex items-center justify-center mb-4">
          {[1, 2].map((n) => (
            <React.Fragment key={n}>
              <div className={`flex flex-col items-center ${step === n ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${step === n ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white'} font-bold text-lg`}>{n}</div>
                <span className="text-xs mt-2 font-semibold uppercase tracking-wide">
                  {n === 1 ? 'Product Info' : 'Results'}
                </span>
              </div>
              {n !== 2 && <div className="w-16 h-1 bg-gray-200 mx-4 rounded" />}
            </React.Fragment>
          ))}
        </div>
        {/* Step label, visually separated */}
        <div className="text-muted-foreground text-sm md:text-base font-semibold uppercase tracking-wide mt-2 mb-2 letter-spacing-wider" style={{ letterSpacing: '0.08em' }}>Step {step}: {step === 1 ? 'Product Information' : step === 2 ? 'Category Results' : 'Review & Save'}</div>
      </div>

      {/* Step 1: Product Input */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="bg-white rounded-2xl shadow-lg p-8 md:p-14 space-y-10 min-h-[520px] w-full">
            <div>
              <h2 className="text-3xl font-bold mb-2">Find Product Category & HSN Code</h2>
            </div>
            <form className="grid grid-cols-1 md:grid-cols-[1.5fr_2fr] gap-12" onSubmit={e => { e.preventDefault(); handleLookup(); }}>
              <div className="space-y-8">
                <div>
                  <label htmlFor="title" className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Product Title</label>
                  <Input
                    id="title"
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    placeholder="Enter your product title..."
                    className="h-12 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full"
                  />
                </div>
                <div>
                  <label htmlFor="sku" className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">SKU (Optional)</label>
                  <Input
                    id="sku"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g., BNF-TY-001"
                    className="h-12 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full"
                  />
                </div>
              </div>
              <div className="flex flex-col h-full">
                <div className="bg-blue-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-3">What you'll get:</h3>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      HSN Code for GST classification
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Amazon Browse Node ID
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Base Category classification
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Subcategory classification
                    </li>
                  </ul>
                </div>
              </div>
            </form>
            <div className="flex justify-center mt-12">
              <Button
                onClick={handleLookup}
                disabled={isLoading}
                className="px-10 py-3 text-lg font-semibold rounded-lg shadow transition-all bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 text-white disabled:opacity-60"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Looking up category...</span>
                  </div>
                ) : (
                  'Find Category & HSN Code'
                )}
              </Button>
            </div>
            {isLoading && (
              <div className="text-center mt-4">
                <p className="text-sm text-gray-600 mb-2">This may take up to 30 seconds...</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: '#fbbd23',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Step 2: Show category results */}
      {step === 2 && listing && (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10 space-y-8 mt-8">
            <div>
              <h2 className="text-2xl font-bold mb-1">Category Classification Results</h2>
              <div className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-4">Step 2: Review & Save</div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Product Information</label>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600">Item Name</label>
                      <Input
                        value={listing.item_name}
                        onChange={e => setListing({ ...listing, item_name: e.target.value })}
                        className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">SKU</label>
                      <Input
                        value={listing.sku || ''}
                        onChange={e => setListing({ ...listing, sku: e.target.value })}
                        className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-muted-foreground text-xs uppercase tracking-wide font-semibold mb-2 block">Browse Node Classification</label>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600">HSN Code</label>
                      <Input
                        value={listing.hsn_code}
                        onChange={e => setListing({ ...listing, hsn_code: e.target.value })}
                        className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full mt-1 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Base Category</label>
                      <Input
                        value={listing.base_category}
                        onChange={e => setListing({ ...listing, base_category: e.target.value })}
                        className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Subcategory</label>
                      <Input
                        value={listing.subcategory}
                        onChange={e => setListing({ ...listing, subcategory: e.target.value })}
                        className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Browse Node ID</label>
                      <Input
                        value={listing.browse_node || ''}
                        onChange={e => setListing({ ...listing, browse_node: e.target.value })}
                        className="h-10 px-4 text-base rounded-lg border focus:ring-2 focus:ring-blue-400 w-full mt-1 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-center mt-8 gap-4">
              <Button onClick={handleSave} disabled={isLoading} className="px-8 py-2 text-base font-semibold rounded-lg shadow transition-all bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 text-white disabled:opacity-60">
                {isLoading ? 'Saving...' : 'Save Classification'}
              </Button>
              <Button onClick={exportListing} variant="outline" className="px-8 py-2 text-base font-semibold rounded-lg border-blue-600 text-blue-700 hover:bg-blue-50">
                Export CSV
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Manual Listings Section (history) */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold mb-4">Previously Looked Up</h2>
        {manualListings.length === 0 ? (
          <p className="text-gray-500">No category lookups found.</p>
        ) : (
          <div className="divide-y rounded-lg border bg-white shadow-sm">
            {manualListings.slice(0, visibleManualCount).map((listing) => {
              const id = listing._id || listing.id;
              const title = listing.item_name || listing.title || 'Untitled';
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
                      onClick={() => {
                        setListing(listing);
                        setListingId(listing._id);
                        setStep(2);
                      }}
                      className="ml-4"
                    >
                      View
                    </Button>
                  </div>
                </div>
              );
            })}
            {manualListings.length > visibleManualCount && (
              <div className="flex justify-center py-4">
                <Button variant="ghost" size="sm" onClick={() => setVisibleManualCount(c => c + 5)}>
                  View Older
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}; 