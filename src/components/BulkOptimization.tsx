import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, AlertCircle, FileText, RefreshCcw, Trash2, X, Filter as FilterIcon, ChevronLeft, ChevronRight, Edit, Save, ArrowDown, ArrowUp, Eye, Filter, Grid3X3, Plus, Zap, Search, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { listingsApi, keyWordApi } from '@/lib/api';
import { useWebSocket } from '@/contexts/WebSocketContext';
import HelpDialog from './HelpDialog';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CsvSource {
  filename: string;
  file_id?: string;
  created_at?: string;
}

type FeatureType = 'hsn' | 'optimize-listings' | 'optimize-keywords' | null;

const findFileIds = (filename: string, map: Record<string, string[]>) => {
  const fileIds: string[] = [];
  const normalized = filename.trim().toLowerCase();

  for (const key of Object.keys(map)) {
    const extractedFilename = extractFilenameFromKey(key);
    if (extractedFilename.trim().toLowerCase() === normalized) {
      fileIds.push(...map[key]);
    }
  }

  return fileIds.length > 0 ? fileIds : undefined;
};

const createFileKey = (filename: string, fileId: string) => {
  return `${filename}_${fileId}`;
};

const extractFilenameFromKey = (fileKey: string) => {
  return fileKey.split('_').slice(0, -1).join('_');
};

// Feature Selection Dialog Component
const FeatureSelectionDialog = ({
  isOpen,
  onClose,
  onFeatureSelect,
}: {
  isOpen: boolean;
  onClose: () => void;
  onFeatureSelect: (feature: FeatureType) => void;
}) => {
  const features = [
    {
      id: "optimize-listings" as FeatureType,
      title: "Enrich Listings",
      description:
        "Optimize your Amazon listings with AI-enhanced titles, bullets, and search-friendly keywords.",
      icon: Zap,
      points: [
        "AI Optimized Titles",
        "Enhanced Bullet Points",
        "AI Product Descriptions",
        "Search Friendly Keywords",
        "SEO Optimization",
      ],
    },
    {
      id: "optimize-keywords" as FeatureType,
      title: "Get Only Keywords",
      description:
        "Extract and generate relevant keywords for your products and listings.",
      icon: Search,
      points: [
        "Keyword Research",
        "Search Volume Data",
        "Competitor Analysis",
        "AI Suggested Keywords",
      ],
    },
    {
      id: "hsn" as FeatureType,
      title: "Get HSN & Tax Codes",
      description:
        "Fetch HSN codes, tax codes and classification info for your products.",
      icon: Grid3X3,
      points: [
        "HSN Code Lookup",
        "Tax Classification",
        "Compliance Check",
        "Regulatory Info",
      ],
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose} >
      <DialogContent className="sm:max-w-3xl bg-white">
        <DialogHeader>
          <DialogTitle>Choose Upload Type</DialogTitle>
          <DialogDescription>
            Select how you’d like to optimize your products
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.id}
                onClick={() => onFeatureSelect(feature.id)}
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">{feature.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {feature.description}
                  </p>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {feature.points.map((point, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const BulkOptimization = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [csvSources, setCsvSources] = useState<CsvSource[]>([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);
  const [listingMap, setListingMap] = useState<Record<string, string[]>>({});
  const [showFeatureDialog, setShowFeatureDialog] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<FeatureType>(null);
  const { toast } = useToast();
  const [fileProgress, setFileProgress] = useState<Record<string, { processed: number; total: number; status: string }>>({});
  const [uploadingFileKey, setUploadingFileKey] = useState<string | null>(null);
  const { addListener, connect } = useWebSocket();
  const [isShowHelp, setIsShowHelp] = useState(false);
  const [selectedFeaturedisplay, setselectedfeaturedisplay] = useState("")
  const setShowHelp = setIsShowHelp;
  const navigate = useNavigate();

  React.useEffect(() => {
    connect();
  }, [connect]);

  const refreshSourcesAndMap = async () => {
    const sourcesResp = await listingsApi.getCsvSources();
    const listingsResp = await listingsApi.getAllListings();
    // Build a robust map here using both responses
    const map: Record<string, string[]> = {};

    // Process sources - each source gets its own unique key
    sourcesResp.sources.forEach((src: any) => {
      if (src.filename && src.file_id) {
        const fileKey = createFileKey(src.filename, src.file_id);
        map[fileKey] = [src.file_id]; // Each file gets its own entry
      }
    });

    // Process listings - ensure we don't duplicate entries
    listingsResp.listings?.forEach((listing: any) => {
      if (listing.filename && listing._id) {
        const fileKey = createFileKey(listing.filename, listing._id);
        if (!map[fileKey]) {
          map[fileKey] = [listing._id];
        }
      }
    });

    setCsvSources(sourcesResp.sources);
    setListingMap(map);
    return map;
  };

  useEffect(() => {
    refreshSourcesAndMap();
  }, []);

  useEffect(() => {
    if (csvSources.length > 0) {
      const topFive = csvSources.slice(0, 5); // ✅ only first 5
      topFive.forEach(async (source) => {
        console.log(source)
        if (!source.filename || !source.file_id) return;
        const fileKey = createFileKey(source.filename, source.file_id);
        try {
          const status = await listingsApi.getFileStatus(source.filename, source.file_id);
          setFileProgress((prev) => ({ ...prev, [fileKey]: status }));
        } catch { }
      });
    }
  }, [listingMap]);

  React.useEffect(() => {
    const unsubscribe = addListener(async (message) => {
      console.log("WebSocket message received:", message);

      // Handle live progress updates
      if (message.file_id && typeof message.count === "number" && typeof message.total === "number") {
        let matchedFilename = "";
        for (const key of Object.keys(listingMap)) {
          if (listingMap[key].includes(message.file_id)) {
            matchedFilename = extractFilenameFromKey(key);
            break;
          }
        }

        if (!matchedFilename) {
          console.error("No filename found for file_id:", message.file_id);
          return;
        }

        const fileKey = createFileKey(matchedFilename, message.file_id);

        setFileProgress((prev) => {
          const prevStatus = prev[fileKey]?.status;
          const newStatus = message.count >= message.total ? "completed" : "processing";
          const prevTotal = prev[fileKey]?.total;

          // ✅ Show progress update (super realistic)
          console.log(
            `Progress [${matchedFilename}]: ${message.count}/${message.total}`
          );

          // ✅ Only trigger toast once when status changes to completed
          if (newStatus === "completed" && prevStatus !== "completed") {
            toast({
              title: "Processing Completed 🎉",
              description: `${matchedFilename} has been fully processed (${message.total} items).`,
            });
          }

          return {
            ...prev,
            [fileKey]: {
              processed: message.count,
              total: message.total || prevTotal,  // fallback
              status: message.count >= (message.total || prevTotal) ? "completed" : "processing",
            },
          };
        });
        return;
      }
    });

    return unsubscribe;
  }, [addListener, listingMap, toast]);

  const processFile = async () => {
    if (!file || !selectedFeature) return;
    setIsProcessing(true);
    try {
      let response;

      // Route to appropriate API based on selected feature
      switch (selectedFeature) {
        case 'optimize-keywords':
          response = await keyWordApi.uploadCsvKeywords(file);
          break;
        case 'optimize-listings':
          response = await listingsApi.uploadCsv(file);
          break;
        case 'hsn':
          // For HSN, we might need a different API or handle differently
          response = await listingsApi.uploadHsnCsv(file); // Placeholder - modify as needed
          break;
        default:
          throw new Error('Invalid feature selected');
      }

      toast({
        title: 'Upload successful!',
        description: `Successfully uploaded ${response.total_listings || response.total || 0} listings. Processing has started.`,
      });

      const newMap = await refreshSourcesAndMap();
      const newFileIds = findFileIds(file.name, newMap);

      if (newFileIds && newFileIds.length > 0) {
        const newFileId = newFileIds[newFileIds.length - 1];
        const fileKey = createFileKey(file.name, newFileId);
        setUploadingFileKey(fileKey);

        const status = await listingsApi.getFileStatus(file.name, newFileId);

        // ✅ Inject total_listings from upload response into file progress
        console.log([fileKey], {
          status: status,
          processed: 0,
          total: response.total_listings || response.total || 0,
        });
        setFileProgress((prev) => {
          console.log("📂 Prev FileProgress:", prev);

          const exists = prev.hasOwnProperty(fileKey);
          console.log(`🔑 FileKey "${fileKey}" exists in prev?`, exists);

          const newState = {
            ...prev,
            [fileKey]: {
              processed: 0,
              total: response.total_listings || response.total || 0,
              status: "processing",
            },
          };

          console.log("✅ New FileProgress State:", newState);
          return newState;
        });
      }

      setFile(null);
      setSelectedFeature(null);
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

  const downloadCsvByFilename = async (filename: string, fileId?: string) => {
    try {
      let targetFileId = fileId;
      if (!targetFileId) {
        const newMap = await refreshSourcesAndMap();
        const fileIds = findFileIds(filename, newMap);
        if (!fileIds || fileIds.length === 0) {
          toast({
            title: 'Download failed',
            description: 'File ID not found for this filename',
            variant: 'destructive',
          });
          return;
        }
        targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
      }

      const fileKey = createFileKey(filename, targetFileId);
      const progress = fileProgress[fileKey];
      if (!progress || progress.processed !== progress.total) {
        toast({
          title: 'Processing not complete',
          description: 'Please wait until all listings are processed.',
          variant: 'destructive',
        });
        return;
      }

      const blob = await listingsApi.downloadCsvById(filename, targetFileId);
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
    const sampleData = `seller-sku,asin1,item-name,item-description
SKU-001,B08XYZ123,Basic Kitchen Knife Set,Professional grade kitchen knife set with wooden block
SKU-002,B09ABC456,Wireless Earbuds,Bluetooth wireless earbuds with charging case`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDeleteListing = async (filename: string, fileId?: string) => {
    let targetFileId = fileId;
    if (!targetFileId) {
      const newMap = await refreshSourcesAndMap();
      const fileIds = findFileIds(filename, newMap);
      if (!fileIds || fileIds.length === 0) return;
      targetFileId = fileIds[fileIds.length - 1];
    }
    try {
      await listingsApi.deleteListing(targetFileId);
      toast({ title: 'Deleted', description: `${filename} deleted.` });
      await refreshSourcesAndMap();
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.message || 'Failed to delete listing', variant: 'destructive' });
    }
  };

  const openViewListings = (source: any) => {
    const fileId = source.file_id;
    const date = source.dates?.[0] || new Date().toISOString().split("T")[0];
    navigate(`/app/manage?file=${fileId}&date=${date}`);
  };

  const topFiveSources = csvSources.slice(0, 5);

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



  const getFeatureDisplayName = (feature: FeatureType) => {
    console.log(feature)
    switch (feature) {
      case 'hsn':
        return 'Get HSN';
      case 'optimize-listings':
        return 'Optimize Listings';
      case 'optimize-keywords':
        return 'Optimize Keywords';
      default:
        return '';
    }
  };

  const handleFeatureSelect = (feature: FeatureType) => {
    console.log(feature);
    setSelectedFeature(feature);
    setselectedfeaturedisplay(getFeatureDisplayName(feature)); // ✅ use `feature` directly
    setShowFeatureDialog(false);
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center w-full justify-between">
            <div className='flex items-center'>
              <Upload className="mr-2 h-5 w-5" />
              Upload Product CSV
            </div>
            <Button variant="secondary"
              size="sm"
              className="flex items-center space-x-4 px-5 bg-[#ee8245] hover:bg-[#ee8245] text-white"
              onClick={() => setShowHelp(true)}>
              Need Help ?
            </Button>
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

          {!selectedFeature ? (
            // STEP 1: Choose Feature
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <h3 className="text-lg font-medium mb-2">Select Optimization Feature</h3>
              <p className="text-sm text-gray-600 mb-4">
                Choose how you’d like to optimize your products
              </p>
              <div className='w-full flex justify-center items-center'>
                <Button
                  onClick={() => setShowFeatureDialog(true)}
                  size="lg"
                  className="flex items-center space-x-2 bg-[#ee8245] hover:bg-[#ee8245]"
                >
                  <Upload className="h-5 w-5" />
                  <span>Choose Feature</span>
                </Button>
              </div>
            </div>
          ) : !file ? (
            // STEP 2: Upload CSV
            <div className="border border-gray-200 rounded-xl p-6 text-center bg-gray-50">
              <Badge variant="secondary" className="mb-4 px-3 py-1 text-sm">
                {selectedFeaturedisplay}
              </Badge>

              <h3 className="text-lg font-medium mb-2">Upload Your CSV File</h3>
              <p className="text-sm text-gray-600 mb-4">
                Drag and drop your CSV file here or click below to upload.
              </p>

              <label
                htmlFor="csv-upload"
                className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition"
              >
                <Upload className="h-10 w-10 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">
                  <span className="font-medium text-purple-600">Click to upload</span> or drag & drop
                </span>
                <span className="text-xs text-gray-400 mt-1">CSV file only</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="csv-upload"
                />
              </label>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFeatureDialog(true)}
                className="mt-4"
              >
                Change Feature
              </Button>
            </div>
          ) : (
            // STEP 3: Feature + File Selected
            <div className="border border-green-200 rounded-xl p-6 text-center bg-green-50">
              <Badge className="mb-3 px-3 py-1 text-sm bg-[#ee8245] text-white">
                {getFeatureDisplayName(selectedFeature)}
              </Badge>
              <p className="text-sm text-gray-700 mb-4">
                You’ve selected <span className="font-semibold">{getFeatureDisplayName(selectedFeature)}</span>{" "}
                and uploaded a file.
              </p>

              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFile(null);
                  }}
                >
                  Change File
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowFeatureDialog(true);
                    // setFile(null);
                  }}
                >
                  Change Feature
                </Button>
              </div>
            </div>
          )}


          {file && selectedFeature && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div className="flex flex-col">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{file.name}</span>
                    <Badge variant="secondary">{(file.size / 1024).toFixed(1)} KB</Badge>
                  </div>
                  <Badge variant="outline" className="text-xs mt-1 w-fit">
                    {getFeatureDisplayName(selectedFeature)}
                  </Badge>
                </div>
                <button
                  type="button"
                  className="ml-2 p-1 rounded hover:bg-gray-200"
                  aria-label="Remove file"
                  onClick={() => {
                    setFile(null);
                    setSelectedFeature(null);
                  }}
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

      {/* Feature Selection Dialog */}
      <FeatureSelectionDialog
        isOpen={showFeatureDialog}
        onClose={() => setShowFeatureDialog(false)}
        onFeatureSelect={handleFeatureSelect}
      />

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
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ee8245]"></div>
            </div>
          ) : csvSources.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Your Uploaded Files</h3>
                <Button onClick={downloadAllCsv} className="flex items-center space-x-2 ">
                  <Download className="h-4 w-4" />
                  <span>Download All Enriched</span>
                </Button>
              </div>

              <div className="grid gap-4">
                {topFiveSources.map((source) => {
                  const fileKey = source.file_id ? createFileKey(source.filename, source.file_id) : source.filename;
                  const progressInfo = fileProgress[fileKey];
                  const isComplete = progressInfo?.status === 'completed';
                  return (
                    <div key={source.file_id || source.filename} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div>
                          <div className="flex items-baseline gap-3">
                            <p className="font-medium">{source.filename}</p>
                            {progressInfo ? (
                              !isComplete && (
                                <div className="w-40 bg-gray-200 rounded-full h-2 flex justify-center item-center">
                                  <p className="text-xs text-gray-500">
                                    {progressInfo?.processed}/{progressInfo?.total}
                                  </p>
                                  <div
                                    className="bg-green-500 h-2 rounded-full"
                                    style={{ width: `${(progressInfo?.processed / progressInfo?.total) * 100}%` }}
                                  ></div>
                                </div>

                              )
                            ) : (
                              <p className="text-xs text-gray-400">Waiting to start...</p>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {isComplete
                              ? "Processing complete!"
                              : progressInfo
                                ? "Processing..."
                                : "Not started"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={() => downloadCsvByFilename(source.filename, source.file_id)}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2"
                          disabled={!isComplete}
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Enriched</span>
                        </Button>
                        <Button
                          onClick={() => openViewListings(source)}

                          size="sm"
                          className="flex items-center space-x-2 "
                          disabled={!isComplete}
                        >
                          <FileText className="h-4 w-4" />
                          <span>View Listings</span>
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
              {csvSources.length > 5 && (
                <div className="flex justify-center mt-4">
                  <Button size="sm" variant="outline" onClick={() => { navigate("/app/all-listings/bulk") }}>
                    View More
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
        </CardContent>
      </Card>
      <HelpDialog isOpen={isShowHelp} onClose={() => setShowHelp(false)} from={"Bulk"} />
    </div >
  );
};