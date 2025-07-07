import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, AlertCircle, FileText, RefreshCcw, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { listingsApi } from '@/lib/api';
import { Progress } from '@/components/ui/progress';
import { useWebSocket } from '@/contexts/WebSocketContext';

interface OptimizedListing {
  asin: string;
  sku: string;
  oldTitle: string;
  newTitle: string;
  bullets: string[];
  backendTerms: string;
}

interface CsvSource {
  filename: string;
  created_at?: string;
}

export const BulkOptimization = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [optimizedListings, setOptimizedListings] = useState<OptimizedListing[]>([]);
  const [csvSources, setCsvSources] = useState<CsvSource[]>([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [listingMap, setListingMap] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const [fileProgress, setFileProgress] = useState<Record<string, { processed: number; total: number; status: string }>>({});
  const [uploadingFilename, setUploadingFilename] = useState<string | null>(null);
  const { addListener, connect } = useWebSocket();

  React.useEffect(() => {
    connect();
  }, [connect]);

  const csvSourcesRef = React.useRef(csvSources);
  const fileProgressRef = React.useRef(fileProgress);

  useEffect(() => {
    csvSourcesRef.current = csvSources;
  }, [csvSources]);

  useEffect(() => {
    fileProgressRef.current = fileProgress;
  }, [fileProgress]);

  // Load CSV sources on component mount
  useEffect(() => {
    loadCsvSources();
    loadListingMap();
  }, []);

  // Fetch status for all files once on mount or when csvSources change
  useEffect(() => {
    if (csvSources.length > 0) {
      csvSources.forEach(async (source) => {
        if (!source.filename) return;
        try {
          const status = await listingsApi.getFileStatus(source.filename);
          setFileProgress((prev) => ({ ...prev, [source.filename]: status }));
        } catch {}
      });
    }
  }, [csvSources]);

  // Subscribe to WebSocket for task_completed
  React.useEffect(() => {
    const unsubscribe = addListener((message) => {
      console.log('WebSocket message received:', message);
      if (message.action === 'task_completed' && message.file_id) {
        // Refresh sources so UI updates immediately
        loadCsvSources();
        loadListingMap();
        // Log all filenames for debugging
        console.log('Current csvSources:', csvSourcesRef.current.map(s => s.filename));
        // Try to match file_id to filename
        let matchedFilename = message.file_id;
        // If not found, try to match by stripping path or extension
        if (!csvSourcesRef.current.some(s => s.filename === matchedFilename)) {
          matchedFilename = csvSourcesRef.current.find(s => s.filename.includes(message.file_id))?.filename || message.file_id;
        }
        console.log('Matched filename for update:', matchedFilename);
        // Mark the file as completed in fileProgress
        setFileProgress((prev) => ({
          ...prev,
          [matchedFilename]: {
            ...(prev[matchedFilename] || {}),
            status: 'completed',
            processed: (prev[matchedFilename]?.total || 1),
            total: (prev[matchedFilename]?.total || 1),
          },
        }));
        console.log('Updated fileProgress:', matchedFilename, fileProgressRef.current[matchedFilename]);
      }
    });
    return unsubscribe;
  }, [addListener]);

  const loadCsvSources = async () => {
    setIsLoadingSources(true);
    try {
      const response = await listingsApi.getCsvSources();
      setCsvSources(response.sources);
    } catch (error: any) {
      toast({
        title: "Error loading sources",
        description: error.message || "Failed to load uploaded CSV files",
        variant: "destructive",
      });
    } finally {
      setIsLoadingSources(false);
    }
  };

  const loadListingMap = async () => {
    try {
      const data = await listingsApi.getAllListings();
      // data.listings is assumed to be an array of listings with _id and filename
      const map: Record<string, string> = {};
      if (data && Array.isArray(data.listings)) {
        data.listings.forEach((listing: any) => {
          if (listing.filename && listing._id) {
            map[listing.filename] = listing._id;
          }
        });
      }
      setListingMap(map);
    } catch {}
  };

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

  const processFile = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      // Use HTTP API for upload
      const response = await listingsApi.uploadCsv(file);
      toast({
        title: 'Upload successful!',
        description: `Successfully uploaded ${response.total_listings} listings. Processing has started.`,
      });
      setUploadingFilename(file.name);
      await loadCsvSources();
      setFile(null);
      const fileInput = document.getElementById('csv-upload') as HTMLInputElement;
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
      const blob = await listingsApi.downloadAllCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'all-enriched-listings.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Download complete",
        description: "All enriched listings have been downloaded.",
      });
    } catch (error: any) {
      toast({
        title: "Download failed",
        description: error.message || "Failed to download CSV file",
        variant: "destructive",
      });
    }
  };

  const downloadCsvByFilename = async (filename: string) => {
    try {
      const progress = fileProgress[filename];
      if (!progress || progress.processed !== progress.total) {
        toast({
          title: 'Processing not complete',
          description: 'Please wait until all listings are processed.',
          variant: 'destructive',
        });
        return;
      }
      const blob = await listingsApi.downloadCsvByFilename(filename);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enriched-${filename}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Download complete',
        description: `Enriched listings from ${filename} have been downloaded.`,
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
    const sampleData = `seller-sku,asin1,item-name,item-description,title,description
SKU-001,B08XYZ123,Basic Kitchen Knife Set,Professional grade kitchen knife set with wooden block,Basic Kitchen Knife Set,Professional grade kitchen knife set with wooden block
SKU-002,B09ABC456,Wireless Earbuds,Bluetooth wireless earbuds with charging case,Wireless Earbuds,Bluetooth wireless earbuds with charging case`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDeleteListing = async (filename: string) => {
    const listingId = listingMap[filename];
    if (!listingId) return;
    try {
      await listingsApi.deleteListing(listingId);
      toast({ title: 'Deleted', description: `${filename} deleted.` });
      await loadCsvSources();
      await loadListingMap();
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.message || 'Failed to delete listing', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload Product CSV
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
              id="csv-upload"
            />
            <label htmlFor="csv-upload" className="cursor-pointer">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-blue-600 hover:text-blue-500">
                  Click to upload
                </span>{' '}
                or drag and drop your CSV file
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
                Manage and download your uploaded CSV files and their enriched versions
              </CardDescription>
            </div>
            <Button 
              onClick={loadCsvSources} 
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
          ) : csvSources.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Your Uploaded Files</h3>
                <Button onClick={downloadAllCsv} className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Download All Enriched</span>
                </Button>
              </div>
              
              <div className="grid gap-4">
                {csvSources.map((source) => {
                  const progress = fileProgress[source.filename];
                  const isUploading = uploadingFilename === source.filename;
                  const isComplete = progress && progress.status === 'completed';
                  return (
                    <div key={source.filename} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">{source.filename}</p>
                          <p className="text-sm text-gray-500">
                            {isComplete
                              ? 'Processing complete!'
                              : isUploading
                                ? 'Processing...'
                                : 'Not processed'}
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
                          onClick={() => downloadCsvByFilename(source.filename)}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2"
                          disabled={!isComplete}
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Enriched</span>
                        </Button>
                        <button
                          type="button"
                          className="p-2 rounded hover:bg-red-100"
                          aria-label="Delete listing"
                          onClick={() => handleDeleteListing(source.filename)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p>No CSV files uploaded yet</p>
              <p className="text-sm">Upload a CSV file above to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Optimized Listings Section - Keep for now but will be populated from backend */}
      {optimizedListings.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Optimized Listings</CardTitle>
                <CardDescription>
                  AI-generated listings ready for export or further editing
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Button onClick={() => setOptimizedListings([])} className="flex items-center space-x-2" variant="outline">
                  <Trash2 className="h-4 w-4" />
                  <span>Clear</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ASIN</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Old Title</TableHead>
                    <TableHead>New Title</TableHead>
                    <TableHead>Bullets</TableHead>
                    <TableHead>Backend Terms</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {optimizedListings.map((listing) => (
                    <TableRow key={listing.asin}>
                      <TableCell className="font-mono">{listing.asin}</TableCell>
                      <TableCell className="font-mono">{listing.sku}</TableCell>
                      <TableCell className="max-w-xs truncate">{listing.oldTitle}</TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate font-medium text-blue-600">
                          {listing.newTitle}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-sm">
                        <div className="space-y-1">
                          {listing.bullets.slice(0, 2).map((bullet, index) => (
                            <div key={index} className="text-xs text-gray-600 truncate">
                              • {bullet}
                            </div>
                          ))}
                          {listing.bullets.length > 2 && (
                            <div className="text-xs text-gray-400">
                              +{listing.bullets.length - 2} more
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-xs text-gray-600">
                        {listing.backendTerms}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
