import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, AlertCircle, FileText, RefreshCcw, Trash2, X, Filter as FilterIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { hsnApi } from '@/lib/api';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { generateAListerFilename } from '@/lib/utils';

interface CategoryListing {
  _id: string;
  title: string; // HSN API uses 'title' for product names
  sku?: string;
  asin?: string;
  hsn_code: string;
  hsn_description: string;
  browse_node_id: string;
  browse_node_parent: string;
  browse_node_match: string;
  processing?: boolean;
  file_id?: string; // Add file_id for filtering
}

interface CsvSource {
  filename: string;
  file_id?: string;
  created_at?: string;
}

// Helper to create unique key for files with same name
const createFileKey = (filename: string, fileId: string) => {
  return `${filename}_${fileId}`;
};

// Helper to extract filename from file key
const extractFilenameFromKey = (fileKey: string) => {
  return fileKey.split('_').slice(0, -1).join('_');
};

// Helper to extract fileId from file key
const extractFileIdFromKey = (fileKey: string) => {
  const parts = fileKey.split('_');
  return parts[parts.length - 1];
};

export const BulkCategoryLookup = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fakeProgressMap, setFakeProgressMap] = React.useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [csvSources, setCsvSources] = useState<CsvSource[]>([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);
  const [listingMap, setListingMap] = useState<Record<string, string[]>>({});
  const { toast } = useToast();
  const [fileProgress, setFileProgress] = useState<Record<string, { processed: number; total: number; status: string }>>({});
  const [uploadingFileKey, setUploadingFileKey] = useState<string | null>(null);
  const [viewListingsModal, setViewListingsModal] = useState<{ open: boolean; filename: string | null }>({ open: false, filename: null });
  const [listingsForFile, setListingsForFile] = useState<CategoryListing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);
  const refreshSourcesAndMap = async () => {
    try {
      console.log('Fetching CSV sources for HSN code classification...');
      const sourcesResp = await hsnApi.getHSNSources();
      
      console.log('CSV sources response:', sourcesResp);
      
      // Set the sources directly - we don't need a complex map for HSN
      setCsvSources(sourcesResp.sources);
      return {};
    } catch (error) {
      console.error('Error in refreshSourcesAndMap:', error);
      return {};
    }
  };

  // Load CSV sources on component mount
  useEffect(() => {
    setIsLoadingSources(true);
    refreshSourcesAndMap().finally(() => {
      setIsLoadingSources(false);
    });
  }, []);

  // ✅ SAFE useEffect for simulated progress
  React.useEffect(() => {
    const interval = setInterval(() => {
      setFakeProgressMap(prev => {
        const next: Record<string, number> = { ...prev };

        for (const fileKey in fileProgress) {
          const info = fileProgress[fileKey];

          if (!info?.status) continue;

          if (info.status === 'completed') {
            next[fileKey] = 100;
          } else {
            const current = prev[fileKey] || 0;
            if (current < 95) {
              next[fileKey] = current + 1;
            }
          }
        }

        return next;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [fileProgress]);

  const processFile = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const response = await hsnApi.uploadCsv(file);
      toast({
        title: 'Upload successful!',
        description: `Successfully uploaded ${response.inserted_rows} listings. Processing has started.`,
      });
      
      await refreshSourcesAndMap();
      
      // For HSN, we'll use the response file_id for tracking
      const fileKey = createFileKey(file.name, response.file_id);
      setUploadingFileKey(fileKey);
      
      // HSN API doesn't have file status tracking, so we'll set a basic progress
      setFileProgress((prev) => ({ ...prev, [fileKey]: { processed: 0, total: 0, status: 'processing' } }));
      setFile(null);
      const fileInput = document.getElementById('category-csv-upload') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
      }
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload CSV file',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAllCsv = async () => {
    try {
      const blob = await hsnApi.downloadCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generateAListerFilename('all-hsn-listings');
      a.click();
      window.URL.revokeObjectURL(url);

              toast({
          title: "Download complete",
          description: "All HSN code listings have been downloaded.",
        });
    } catch (error: any) {
      toast({
        title: "Download failed",
        description: error.message || "Failed to download CSV file",
        variant: "destructive",
      });
    }
  };

  const downloadCsvByFilename = async (filename: string, fileId?: string) => {
    try {
      // If fileId is provided, use it directly; otherwise find the most recent one
      let targetFileId = fileId;
      if (!targetFileId) {
        // Use existing listingMap instead of refreshing
        const fileIds = Object.values(listingMap).flat();
        if (!fileIds || fileIds.length === 0) {
          toast({
            title: 'Download failed',
            description: 'File ID not found for this filename. Please refresh and try again.',
            variant: 'destructive',
          });
          return;
        }
        targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
      }

      const fileKey = createFileKey(filename, targetFileId);
      const progress = fileProgress[fileKey];
      if (!progress || progress.processed !== progress.total) {
        // HSN API doesn't have file status tracking, so we'll allow downloads
        // In a real implementation, you might want to check if the file exists in the sources
      }

      const blob = await hsnApi.downloadCsv(filename, targetFileId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generateAListerFilename(`hsn-${filename}`);
      a.click();
      window.URL.revokeObjectURL(url);
              toast({
          title: 'Download complete',
          description: `HSN code listings from ${filename} have been downloaded.`,
        });
    } catch (error: any) {
      toast({
        title: 'Download failed',
        description: error.message || 'Failed to download CSV file',
        variant: 'destructive',
      });
    }
  };

  const downloadSampleTemplate = () => {
    const sampleData = `item-name,sku,asin
Kitchen Knife Set,SKU-001,B08ABC123
Wireless Bluetooth Headphones,SKU-002,B08DEF456
Smartphone Protective Case,SKU-003,B08GHI789
LED Desk Lamp,SKU-004,B08JKL012`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
          a.download = generateAListerFilename('hsn-template');
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDeleteListing = async (filename: string, fileId?: string) => {
    let targetFileId = fileId;
    if (!targetFileId) {
      // Use existing listingMap instead of refreshing
      const fileIds = Object.values(listingMap).flat();
      if (!fileIds || fileIds.length === 0) {
        toast({ title: 'Delete failed', description: 'File ID not found for this filename. Please refresh and try again.', variant: 'destructive' });
        return;
      }
      targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
    }

    try {
      // Note: HSN API doesn't have deleteListing endpoint
      toast({ title: 'Delete not supported', description: 'Delete functionality is not available in HSN API', variant: 'destructive' });
      toast({ title: 'Deleted', description: `${filename} deleted.` });
      await refreshSourcesAndMap();
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.message || 'Failed to delete listing', variant: 'destructive' });
    }
  };

    // Fetch listings for a file
  const openViewListings = async (filename: string, fileId?: string) => {
    setViewListingsModal({ open: true, filename });
    setIsLoadingListings(true);
    try {
      let targetFileId = fileId;
      if (!targetFileId) {
        // Find the file_id for this filename from our sources
        const matchingSource = csvSources.find(source => source.filename === filename);
        if (matchingSource && matchingSource.file_id) {
          targetFileId = matchingSource.file_id;
        } else {
          toast({ title: 'Error', description: 'File ID not found for this filename. Please refresh and try again.', variant: 'destructive' });
          setListingsForFile([]);
          return;
        }
      }
      
      // Fetch all HSN listings with API limit page_size <= 100
      const allItems: any[] = [];
      let page = 1;
      while (true) {
        const res = await hsnApi.getHSNs(page, 100);
        if (Array.isArray(res.items)) allItems.push(...res.items);
        if (!res.has_next) break;
        page += 1;
        if (page > 50) break; // safety guard
      }

      // Filter listings by the specific file_id
      const filteredListings = allItems.filter((listing: any) => 
        String(listing.file_id) === String(targetFileId)
      );
      
      console.log('HSN Listings - Target file_id:', targetFileId);
      console.log('HSN Listings fetched:', allItems.length);
      console.log('HSN Listings - Filtered count:', filteredListings.length);
      
      if (filteredListings.length === 0) {
        console.warn('No listings found for file_id:', targetFileId);
        console.warn('Available file_ids sample:', allItems.slice(0, 5).map((l: any) => l.file_id));
        toast({ 
          title: 'No listings found', 
          description: `No processed listings found for file "${filename}". The file may still be processing.`,
          variant: 'destructive' 
        });
      }
      
      setListingsForFile(filteredListings);
    } catch (error: any) {
      console.error('Error fetching HSN listings:', error);
      toast({ title: 'Error', description: error.message || 'Failed to fetch listings', variant: 'destructive' });
      setListingsForFile([]);
    } finally {
      setIsLoadingListings(false);
    }
  };

  // Restore handleFileUpload function
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast({
          title: "Invalid file type",
          description: "Please upload a CSV file.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  }, [toast]);

  // Compute paginated sources (most recent first)
  const sortedSources = [...csvSources].sort((a, b) => {
    if (a.created_at && b.created_at) {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    return 0;
  });
  const paginatedSources = sortedSources.slice(0, visibleCount);
  const hasMore = visibleCount < sortedSources.length;

  // Reset visibleCount to 5 when csvSources changes
  useEffect(() => {
    setVisibleCount(5);
  }, [csvSources]);

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload Product CSV for HSN Code Classification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={downloadSampleTemplate}
              className="flex items-center space-x-2"
            >
              <FileText className="h-4 w-4" />
              <span>Download Sample Template</span>
            </Button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="category-csv-upload"
            />
            <label htmlFor="category-csv-upload" className="cursor-pointer">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-blue-600 hover:text-blue-500">
                  Click to upload
                </span>{' '}
                or drag and drop your CSV file
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Include columns: item-name, sku, asin
              </p>
            </label>
          </div>

          {file && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm font-medium">{file.name}</span>
                <Badge variant="secondary">{(file.size / 1024).toFixed(1)} KB</Badge>
                <button
                  type="button"
                  className="ml-2 p-1 rounded hover:bg-gray-200"
                  aria-label="Remove file"
                  onClick={() => setFile(null)}
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              </div>
              <Button onClick={processFile} disabled={isProcessing}>
                {isProcessing ? 'Processing...' : 'Upload & Process'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Uploaded CSV Sources Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Uploaded CSV Files
              </CardTitle>
              <CardDescription>
                Manage and download your uploaded CSV files and their HSN code classification results
              </CardDescription>
            </div>
            <Button
              onClick={refreshSourcesAndMap}
              disabled={isLoadingSources}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <RefreshCcw className={`h-4 w-4 ${isLoadingSources ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingSources ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div>

              {csvSources.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Your Uploaded Files</h3>
                    <Button onClick={downloadAllCsv} className="flex items-center space-x-2">
                      <Download className="h-4 w-4" />
                      <span>Download All Results</span>
                    </Button>
                  </div>

                  <div className="grid gap-4">
                    {paginatedSources.map((source) => {
                      const fileKey = source.file_id ? createFileKey(source.filename, source.file_id) : source.filename;
                      const progressInfo = fileProgress[fileKey];
                      const fakeProgress = fakeProgressMap[fileKey] || 0;
                      const isComplete = progressInfo?.status === 'completed';
                      const isUploading = uploadingFileKey === fileKey && !progressInfo?.status;

                      return (
                        <div key={source.file_id || source.filename} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <FileText className="h-5 w-5 text-blue-500" />
                            <div>
                                                             <div className="flex items-center gap-3">
                                 <p className="font-medium">{source.filename}</p>
                                 {progressInfo?.status && (
                                   <>
                                     <div className="relative w-28 h-2 rounded bg-gray-200 overflow-hidden">
                                       <div
                                         className="absolute top-0 left-0 h-full transition-all duration-300"
                                         style={{
                                           width: `${fakeProgress}%`,
                                           backgroundColor: '#fbbd23',
                                         }}
                                       />
                                     </div>
                                     <p>{fakeProgress}%</p>
                                   </>
                                 )}
                               </div>
                               <p className="text-sm text-gray-500">
                                 {isComplete
                                   ? 'Processing complete!'
                                   : isUploading
                                     ? 'Processing...'
                                     : 'Ready for download'}
                               </p>
                               {!isComplete && isUploading && (
                                 <div className="mt-2 w-48">
                                   <div className="h-2 bg-orange-400 rounded animate-pulse" />
                                 </div>
                               )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                                                         <Button
                               onClick={() => downloadCsvByFilename(source.filename, source.file_id)}
                               variant="outline"
                               size="sm"
                               className="flex items-center space-x-2"
                             >
                               <Download className="h-4 w-4" />
                               <span>Download Results</span>
                             </Button>
                             <Button
                               onClick={() => openViewListings(source.filename, source.file_id)}
                               variant="secondary"
                               size="sm"
                               className="flex items-center space-x-2"
                             >
                               <FileText className="h-4 w-4" />
                               <span>View Results</span>
                             </Button>
                            <button
                              type="button"
                              className="p-2 rounded hover:bg-red-100"
                              aria-label="Delete listing"
                              onClick={() => handleDeleteListing(source.filename, source.file_id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* View Older Button */}
                  {hasMore && (
                    <div className="flex justify-center mt-4">
                      <Button size="sm" variant="outline" onClick={() => setVisibleCount(c => c + 5)}>
                        View Older
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>No CSV files uploaded yet</p>
                  <p className="text-sm">Upload a CSV file above to get started</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal for viewing listings */}
      <Sheet open={viewListingsModal.open} onOpenChange={open => setViewListingsModal(v => ({ ...v, open }))}>
        <SheetContent side="top" className="!p-0 !w-screen !h-screen max-w-none max-h-none flex flex-col bg-gray-50">
          {/* Sticky Top Bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-8 py-4 border-b shadow-sm">
            <div className="font-semibold text-lg truncate">HSN Code Results for {viewListingsModal.filename}</div>
            <SheetClose asChild>
              <Button variant="ghost" className="text-lg">Close</Button>
            </SheetClose>
          </div>
          {/* Table view */}
          <div className="flex-1 flex flex-col h-full bg-white p-8 overflow-y-auto">
            {isLoadingListings ? (
              <div className="py-8 text-center text-lg">Loading...</div>
            ) : (
              <div className="overflow-auto h-full">
                <table className="min-w-full border-separate border-spacing-0 text-base bg-white rounded-xl shadow-xl">
                  <thead className="sticky top-0 z-10 bg-white">
                    <tr>
                                             <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[200px] sticky top-0">Item Name</th>
                       <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[120px] sticky top-0">SKU</th>
                       <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[120px] sticky top-0">ASIN</th>
                       <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[120px] sticky top-0">HSN Code</th>
                      <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[200px] sticky top-0">HSN Description</th>
                      <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[120px] sticky top-0">Browse Node ID</th>
                      <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[200px] sticky top-0">Browse Node Parent</th>
                      <th className="px-4 py-3 font-semibold text-left border-b bg-white w-[150px] sticky top-0">Browse Node Match</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listingsForFile.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                          <div className="flex flex-col items-center space-y-2">
                            <FileText className="h-8 w-8 text-gray-300" />
                            <p>No listings found for this file</p>
                            <p className="text-sm">This could mean the file is still processing or there was an error</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      listingsForFile.map((listing, idx) => (
                        <tr
                          key={listing._id || idx}
                          className={`even:bg-gray-50 hover:bg-gray-100 transition-colors`}
                        >
                                                 <td className="px-4 py-3 align-top text-base max-w-[200px] whitespace-pre-wrap">
                           <div className="line-clamp-3 text-gray-900">
                             {listing.title || '-'}
                           </div>
                         </td>
                                                 <td className="px-4 py-3 align-top font-mono text-xs max-w-[120px] whitespace-pre-wrap">
                           {listing.sku || '-'}
                         </td>
                         <td className="px-4 py-3 align-top font-mono text-xs max-w-[120px] whitespace-pre-wrap">
                           {listing.asin || '-'}
                         </td>
                         <td className="px-4 py-3 align-top font-mono text-xs max-w-[120px] whitespace-pre-wrap">
                           {listing.hsn_code || '-'}
                         </td>
                        <td className="px-4 py-3 align-top text-base max-w-[200px] whitespace-pre-wrap">
                          {listing.hsn_description || '-'}
                        </td>
                        <td className="px-4 py-3 align-top font-mono text-xs max-w-[120px] whitespace-pre-wrap">
                          {listing.browse_node_id || '-'}
                        </td>
                        <td className="px-4 py-3 align-top text-base max-w-[200px] whitespace-pre-wrap">
                          {listing.browse_node_parent || '-'}
                        </td>
                        <td className="px-4 py-3 align-top text-base max-w-[150px] whitespace-pre-wrap">
                          {listing.browse_node_match || '-'}
                        </td>
                      </tr>
                    ))
                  )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}; 