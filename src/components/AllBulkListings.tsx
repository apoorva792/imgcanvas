import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, AlertCircle, FileText, RefreshCcw, Trash2, X, Filter as FilterIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { listingsApi } from '@/lib/api';
import { generateAListerFilename } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { useWebSocket } from '@/contexts/WebSocketContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import parse, { domToReact } from 'html-react-parser';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import HelpDialog from './HelpDialog';
import { Slider } from "@/components/ui/slider";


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
    file_id?: string;
    created_at?: string;
}

// Add a helper function to render red highlights from HTML
function renderRedHighlights(html: string) {
    return parse(html, {
        replace: domNode => {
            if (
                domNode.type === 'tag' &&
                domNode.name === 'span' &&
                domNode.attribs &&
                domNode.attribs.style &&
                domNode.attribs.style.includes('color:red')
            ) {
                // Use domToReact for children to preserve nested structure
                return <span style={{ color: 'red' }}>{domToReact(domNode.children as any)}</span>;
            }
            // For all other nodes, return undefined to keep them as-is
            return undefined;
        }
    });
}

// Utility to strip HTML tags
function stripHtml(html: string) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

// Helper to find fileId by filename (returns array of fileIds for files with same name)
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

export const GetAllBulkListings = () => {
    const [file, setFile] = useState<File | null>(null);
    const [fakeProgressMap, setFakeProgressMap] = useState<Record<string, number>>({});
    const [isProcessing, setIsProcessing] = useState(false);
    const [optimizedListings, setOptimizedListings] = useState<OptimizedListing[]>([]);
    const [csvSources, setCsvSources] = useState<CsvSource[]>([]);
    const [isLoadingSources, setIsLoadingSources] = useState(false);
    // const [selectedSource, setSelectedSource] = useState<string | null>(null);
    const [listingMap, setListingMap] = useState<Record<string, string[]>>({});
    const { toast } = useToast();
    const [fileProgress, setFileProgress] = useState<Record<string, { processed: number; total: number; status: string }>>({});
    const [uploadingFileKey, setUploadingFileKey] = useState<string | null>(null);
    const { addListener, connect } = useWebSocket();
    const [viewListingsModal, setViewListingsModal] = useState<{ open: boolean; filename: string | null }>({ open: false, filename: null });
    const [listingsForFile, setListingsForFile] = useState<any[]>([]);
    const [isLoadingListings, setIsLoadingListings] = useState(false);
    const [selectedListing, setSelectedListing] = useState<any | null>(null);
    const [editListing, setEditListing] = useState<any | null>(null);
    const [isSavingListing, setIsSavingListing] = useState(false);
    // const [showJsonPreview, setShowJsonPreview] = useState(false);
    // const [currentPage, setCurrentPage] = useState(1);
    // const filesPerPage = 5;
    const [visibleCount, setVisibleCount] = useState(5);
    const [showOnlyWithRestrictedKeywords, setShowOnlyWithRestrictedKeywords] = useState(false);
    const [currentListingIndex, setCurrentListingIndex] = useState<number>(-1);
    const [isShowHelp, setIsShowHelp] = useState(false);
    const setShowHelp = setIsShowHelp;
    // const [showMoreDialogOpen, setShowMoreDialogOpen] = useState(false);
    const [isListingDetailLoading, setIsListingDetailLoading] = useState(false);
    const [listingsMaxCount, setListingsMaxCount] = useState<number>(0); // default 0 = no filter
    const [statusFilter, setStatusFilter] = useState<'all' | 'processing' | 'processed'>('all');



    // Get filtered listings based on current filter
    const getFilteredListings = () => {
        return showOnlyWithRestrictedKeywords
            ? listingsForFile.filter(listing => Array.isArray(listing.restricted_keywords) ? listing.restricted_keywords.length > 0 && listing.restricted_keywords.some((kw: string) => kw && kw.trim() !== '') : listing.restricted_keywords && listing.restricted_keywords.trim && listing.restricted_keywords.trim() !== '')
            : listingsForFile;
    };

    // Reset current listing index when filter changes
    useEffect(() => {
        if (currentListingIndex >= 0) {
            const filteredListings = getFilteredListings();
            if (currentListingIndex >= filteredListings.length) {
                setCurrentListingIndex(-1);
                setEditListing(null);
                setSelectedListing(null);
            }
        }
    }, [showOnlyWithRestrictedKeywords, listingsForFile, currentListingIndex]);

    useEffect(() => {
        connect();
    }, [connect]);

    const csvSourcesRef = useRef(csvSources);
    const fileProgressRef = useRef(fileProgress);

    useEffect(() => {
        csvSourcesRef.current = csvSources;
    }, [csvSources]);

    useEffect(() => {
        fileProgressRef.current = fileProgress;
    }, [fileProgress]);

    // Combine both API responses into a single mapping function
    const refreshSourcesAndMap = async () => {
        try {
            // setIsLoadingSources(true)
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
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoadingListings(false)
        }
    };

    // Load CSV sources on component mount
    useEffect(() => {
        refreshSourcesAndMap();
    }, []);

    // Fetch status for all files once on mount or when csvSources or listingMap change
    useEffect(() => {
        if (csvSources.length > 0) {
            const fetchStatuses = async () => {
                for (const source of csvSources) {
                    if (!source.filename || !source.file_id) continue;
                    const fileKey = createFileKey(source.filename, source.file_id);
                    try {
                        const status = await listingsApi.getFileStatus(source.filename, source.file_id);
                        setFileProgress((prev) => ({ ...prev, [fileKey]: status }));
                    } catch { }
                }
            };
            fetchStatuses();
        }
    }, [csvSources, listingMap]);

    // Subscribe to WebSocket for task_completed
    useEffect(() => {
        const unsubscribe = addListener(async (message) => {
            console.log('WebSocket message received:', message);

            if (message.action === 'task_completed' && message.file_id) {
                // Refresh sources and get new map
                const newMap = await refreshSourcesAndMap();

                // Try to find the matching filename for the file_id
                let matchedFilename = '';
                for (const key of Object.keys(newMap)) {
                    if (newMap[key].includes(message.file_id)) {
                        matchedFilename = extractFilenameFromKey(key);
                        break;
                    }
                }

                if (!matchedFilename) {
                    console.error('Could not find filename for file_id:', message.file_id);
                    return;
                }

                console.log('Matched filename for update:', matchedFilename);

                try {
                    // Fetch latest status from server
                    const status = await listingsApi.getFileStatus(matchedFilename, message.file_id);
                    const fileKey = createFileKey(matchedFilename, message.file_id);

                    setFileProgress((prev) => ({
                        ...prev,
                        [fileKey]: status,
                    }));

                    console.log('Updated fileProgress:', fileKey, status);
                } catch (error) {
                    console.error('Failed to fetch file status after task_completed:', error);
                }
            }
        });

        return unsubscribe;
    }, [addListener]);

    // ✅ SAFE useEffect for simulated progress
    useEffect(() => {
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




    const downloadSampleTemplate = () => {
        const sampleData = `seller-sku,asin1,item-name,item-description
SKU-001,B08XYZ123,Basic Kitchen Knife Set,Professional grade kitchen knife set with wooden block
SKU-002,B09ABC456,Wireless Earbuds,Bluetooth wireless earbuds with charging case`;

        const blob = new Blob([sampleData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = generateAListerFilename('sample-template');
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const downloadAllCsv = async () => {
        try {
            const blob = await listingsApi.downloadAllCsv();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = generateAListerFilename('all-enriched-listings');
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
            const newMap = await refreshSourcesAndMap();
            // Get the new fileId for the uploaded file
            const newFileIds = findFileIds(file.name, newMap);
            if (newFileIds && newFileIds.length > 0) {
                // Get the most recent fileId (last in the array)
                const newFileId = newFileIds[newFileIds.length - 1];
                const fileKey = createFileKey(file.name, newFileId);
                setUploadingFileKey(fileKey);
                const status = await listingsApi.getFileStatus(file.name, newFileId);
                setFileProgress((prev) => ({ ...prev, [fileKey]: status }));
            }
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

    const downloadCsvByFilename = async (filename: string, fileId?: string) => {
        try {
            // If fileId is provided, use it directly; otherwise find the most recent one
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
            a.download = generateAListerFilename(`enriched-${filename}`);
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


    const handleDeleteListing = async (filename: string, fileId?: string) => {
        let targetFileId = fileId;
        if (!targetFileId) {
            const newMap = await refreshSourcesAndMap();
            const fileIds = findFileIds(filename, newMap);
            if (!fileIds || fileIds.length === 0) return;
            targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
        }

        try {
            await listingsApi.deleteListing(targetFileId);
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
        setSelectedListing(null);
        setEditListing(null);
        setCurrentListingIndex(-1);
        try {
            let targetFileId = fileId;
            if (!targetFileId) {
                let fileIds = findFileIds(filename, listingMap);
                if (!fileIds || fileIds.length === 0) {
                    const newMap = await refreshSourcesAndMap();
                    fileIds = findFileIds(filename, newMap);
                }
                if (!fileIds || fileIds.length === 0) {
                    toast({ title: 'Error', description: 'File ID not found for this filename', variant: 'destructive' });
                    setListingsForFile([]);
                    return;
                }
                targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
            }
            const res = await listingsApi.getListingsByFilename(filename, targetFileId);
            setListingsForFile(res.listings || []);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to fetch listings', variant: 'destructive' });
            setListingsForFile([]);
        } finally {
            setIsLoadingListings(false);
        }
    };

    // Handle edit field change
    const handleEditField = (field: string, value: any) => {
        setEditListing((prev: any) => ({ ...prev, [field]: value }));
    };

    // Save edited listing
    const handleSaveListing = async () => {
        if (!editListing || !editListing._id) return;
        setIsSavingListing(true);
        try {
            // Prepare data: strip HTML from product_title and bullet_points, keep product_description as HTML
            const updateData = {
                ...editListing,
                product_title: editListing.product_title ? stripHtml(editListing.product_title) : '',
                bullet_points: Array.isArray(editListing.bullet_points)
                    ? editListing.bullet_points.map((bp: string) => stripHtml(bp))
                    : [],
                // product_description remains as HTML
            };
            await listingsApi.updateListing(editListing._id, updateData);
            toast({ title: 'Saved', description: 'Listing updated successfully.' });
            // Update the listings in the table
            setListingsForFile((prev) => prev.map(l => l._id === editListing._id ? { ...editListing, ...updateData } : l));
            setSelectedListing({ ...editListing, ...updateData });
            // Keep the user in edit mode instead of going back to table
            setEditListing({ ...editListing, ...updateData });
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to save listing', variant: 'destructive' });
        } finally {
            setIsSavingListing(false);
        }
    };

    // Navigate to next listing
    const handleNextListing = async () => {
        const filteredListings = getFilteredListings();
        const nextIndex = currentListingIndex + 1;
        if (nextIndex < filteredListings.length) {
            try {
                const nextListing = filteredListings[nextIndex];
                const data = await listingsApi.getListingById(nextListing._id);
                const enriched = Array.isArray(data) ? data[0] : data;
                setSelectedListing(enriched);
                setEditListing(enriched);
                setCurrentListingIndex(nextIndex);
            } catch (error: any) {
                toast({ title: 'Error', description: error.message || 'Failed to fetch next listing', variant: 'destructive' });
            }
        }
    };

    // Navigate to previous listing
    const handlePreviousListing = async () => {
        const filteredListings = getFilteredListings();
        const prevIndex = currentListingIndex - 1;
        if (prevIndex >= 0) {
            try {
                const prevListing = filteredListings[prevIndex];
                const data = await listingsApi.getListingById(prevListing._id);
                const enriched = Array.isArray(data) ? data[0] : data;
                setSelectedListing(enriched);
                setEditListing(enriched);
                setCurrentListingIndex(prevIndex);
            } catch (error: any) {
                toast({ title: 'Error', description: error.message || 'Failed to fetch previous listing', variant: 'destructive' });
            }
        }
    };

    // Compute paginated sources (most recent first)
    const sortedSources = [...csvSources].sort((a, b) => {
        if (a.created_at && b.created_at) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return 0;
    });
    const paginatedSources = sortedSources.slice(0, visibleCount);
    const hasMore = visibleCount < sortedSources.length;


    useEffect(() => {
        setVisibleCount(5);
    }, [csvSources]);

    // Keyboard navigation removed - only button clicks will navigate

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

    const filteredSources = sortedSources.filter((source) => {
        const fileKey = source.file_id
            ? createFileKey(source.filename, source.file_id)
            : source.filename;

        const progressInfo = fileProgress[fileKey];
        const isComplete = progressInfo?.status === 'completed';
        const totalListings = progressInfo?.total || 0;

        // Listings count filter
        if (listingsMaxCount > 0 && totalListings > listingsMaxCount) return false;

        // Status filter
        if (statusFilter === 'processing' && isComplete) return false;
        if (statusFilter === 'processed' && !isComplete) return false;

        return true;
    });

    return (
        <div className="space-y-6">
            {/* Upload Section */}
            {/* <Card>
                <CardHeader>
                    <CardTitle className="flex items-center w-full justify-between">
                        <div className='flex items-center'><Upload className="mr-2 h-5 w-5" />
                            Upload Product CSV</div>
                        <Button variant="secondary"
                            size="sm"
                            className="flex items-center space-x-4 px-5"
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
            </Card> */}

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
                        {/* <Button
                            onClick={refreshSourcesAndMap}
                            disabled={isLoadingSources}
                            variant="outline"
                            className="flex items-center space-x-2"
                        >
                            <RefreshCcw className={`h-4 w-4 ${isLoadingSources ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </Button> */}
                        <div className="flex justify-center gap-4 items-center">
                            <label className="text-sm font-medium pl-2">Status:</label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                                className="border rounded px-2 py-1 text-sm"
                            >
                                <option value="all">All Status</option>
                                <option value="processing">Processing</option>
                                <option value="processed">Processed</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoadingSources ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : filteredSources.length > 0 ? (
                        <div className="space-y-4">
                            {/* <div className="flex items-center justify-between">
                                <h3 className="text-lg font-medium">Your Uploaded Files</h3>
                                <Button onClick={downloadAllCsv} className="flex items-center space-x-2">
                                    <Download className="h-4 w-4" />
                                    <span>Download All Enriched</span>
                                </Button>
                            </div> */}

                            <div className="grid gap-4 h-120 overflow-hidden overflow-y-scroll">
                                {filteredSources.map((source) => {
                                    const fileKey = source.file_id ? createFileKey(source.filename, source.file_id) : source.filename;
                                    const progressInfo = fileProgress[fileKey];
                                    const fakeProgress = fakeProgressMap[fileKey] || 0;
                                    const isComplete = progressInfo?.status === 'completed';

                                    const isUploading = uploadingFileKey === fileKey && !progressInfo?.status;
                                    // const fileKey = source.file_id ? createFileKey(source.filename, source.file_id) : source.filename;
                                    // const progressInfo = fileProgress[fileKey];
                                    // const isComplete = progressInfo?.status === 'completed';

                                    // const [fakeProgress, setFakeProgress] = React.useState(0);

                                    // // Simulate slow progress unless completed
                                    // React.useEffect(() => {
                                    //   if (!progressInfo || !progressInfo.status) return;

                                    //   if (progressInfo.status === 'completed') {
                                    //     setFakeProgressMap(prev => ({ ...prev, [fileKey]: 100 }));
                                    //     return;
                                    //   }

                                    //   const interval = setInterval(() => {
                                    //     setFakeProgressMap(prev => {
                                    //       const current = prev[fileKey] || 0;
                                    //       if (current >= 95) return prev;
                                    //       return { ...prev, [fileKey]: current + 1 };
                                    //     });
                                    //   }, 300);

                                    //   return () => clearInterval(interval);
                                    // }, [progressInfo, fileKey]);
                                    return (
                                        <div key={source.file_id || source.filename} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center space-x-3">
                                                <FileText className="h-5 w-5 text-blue-500" />
                                                <div>
                                                    {progressInfo?.status && (
                                                        <div className="flex items-center gap-3">
                                                            <p className="font-medium">{source.filename}</p>
                                                            {/* <div className="relative w-28 h-2 rounded bg-gray-200 overflow-hidden">
                                                                <div
                                                                    className="absolute top-0 left-0 h-full transition-all duration-300"
                                                                    style={{
                                                                        width: `${fakeProgress}%`,
                                                                        backgroundColor: '#fbbd23',
                                                                    }}
                                                                />
                                                            </div>
                                                            <p>{fakeProgress}%</p> */}

                                                        </div>
                                                    )}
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
                                                    onClick={() => openViewListings(source.filename, source.file_id)}
                                                    variant="secondary"
                                                    size="sm"
                                                    className="flex items-center space-x-2"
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
                            {/* {remainingSources.length > 0 && (
                                <div className="flex justify-center mt-4">
                                    <Button size="sm" variant="outline" onClick={() => setShowMoreDialogOpen(true)}>
                                        View More
                                    </Button>
                                </div>
                            )} */}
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
            {/* Modal for viewing listings */}
            <Sheet open={viewListingsModal.open} onOpenChange={open => setViewListingsModal(v => ({ ...v, open }))}>
                <SheetContent side="top" className="!p-0 !w-screen !h-screen max-w-none max-h-none flex flex-col bg-gray-50">
                    {/* Sticky Top Bar */}
                    <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-8 py-4 border-b shadow-sm">
                        <div className="font-semibold text-lg truncate">Listings for {viewListingsModal.filename}</div>
                        <SheetClose asChild>
                            <Button variant="ghost" className="text-lg">Close</Button>
                        </SheetClose>
                    </div>
                    {/* 2-Column Layout (now just one column: table) */}
                    <div className="flex-1 flex flex-col h-full bg-white p-8 overflow-y-auto">
                        {isListingDetailLoading ? (
                            <div className="flex-1 flex items-center justify-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                            </div>
                        ) : isLoadingListings ? (
                            <div className="py-8 text-center text-lg">Loading...</div>
                        ) : editListing ? (
                            <>
                                <Button variant="ghost" size="sm" onClick={() => { setSelectedListing(null); setEditListing(null); setCurrentListingIndex(-1); }}>&larr; Back to Table</Button>
                                <div className="mt-4 space-y-6 pb-32"> {/* Add padding-bottom to prevent overlap */}
                                    {/* Title */}
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="font-semibold text-blue-700">Product Title</label>
                                            <span className="text-xs text-gray-500">{(editListing?.product_title || '').length}/200</span>
                                        </div>
                                        {editListing ? (
                                            <ReactQuill
                                                theme="snow"
                                                value={editListing?.product_title || ''}
                                                onChange={val => handleEditField('product_title', val)}
                                                className="bg-white rounded"
                                            />
                                        ) : (
                                            <div className="prose prose-base max-w-none bg-gray-50 border rounded p-2">
                                                {renderRedHighlights(selectedListing?.product_title || '')}
                                            </div>
                                        )}
                                    </div>
                                    {/* Description */}
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="font-semibold text-blue-700">Product Description</label>
                                            <span className="text-xs text-gray-500">{(editListing?.product_description || '').replace(/<[^>]+>/g, '').length}/2000</span>
                                        </div>
                                        <ReactQuill
                                            theme="snow"
                                            value={editListing?.product_description || ''}
                                            onChange={val => handleEditField('product_description', val)}
                                            className="bg-white rounded"
                                        />
                                    </div>
                                    {/* Bullets as dynamic list */}
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="font-semibold text-blue-700">Bullet Points</label>
                                            <span className="text-xs text-gray-500">{(editListing?.bullet_points || []).reduce((acc, bp) => acc + (bp?.length || 0), 0)}/1000</span>
                                        </div>
                                        <div className="space-y-4">
                                                                                         {(editListing?.bullet_points || []).map((bp: string, idx: number) => (
                                                 <div key={`${editListing?._id || 'no-id'}-bullet-${idx}`} className="w-full">
                                                    {editListing ? (
                                                        <ReactQuill
                                                            theme="snow"
                                                            value={bp}
                                                            onChange={val => {
                                                                const newBullets = [...editListing.bullet_points];
                                                                newBullets[idx] = val;
                                                                handleEditField('bullet_points', newBullets);
                                                            }}
                                                            className="bg-white rounded min-h-[48px]"
                                                        />
                                                    ) : (
                                                        <div className="prose prose-base max-w-none bg-gray-50 border rounded p-2">
                                                            {renderRedHighlights(bp)}
                                                        </div>
                                                    )}
                                                    <div className="flex gap-2 mt-1">
                                                        <Button type="button" size="icon" variant="ghost" onClick={() => {
                                                            const newBullets = editListing.bullet_points.filter((_: any, i: number) => i !== idx);
                                                            handleEditField('bullet_points', newBullets);
                                                        }}><Trash2 className="h-4 w-4" /></Button>
                                                        <Button type="button" size="icon" variant="ghost" disabled={idx === 0} onClick={() => {
                                                            if (idx === 0) return;
                                                            const newBullets = [...editListing.bullet_points];
                                                            [newBullets[idx - 1], newBullets[idx]] = [newBullets[idx], newBullets[idx - 1]];
                                                            handleEditField('bullet_points', newBullets);
                                                        }}>&uarr;</Button>
                                                        <Button type="button" size="icon" variant="ghost" disabled={idx === editListing.bullet_points.length - 1} onClick={() => {
                                                            if (idx === editListing.bullet_points.length - 1) return;
                                                            const newBullets = [...editListing.bullet_points];
                                                            [newBullets[idx + 1], newBullets[idx]] = [newBullets[idx], newBullets[idx + 1]];
                                                            handleEditField('bullet_points', newBullets);
                                                        }}>&darr;</Button>
                                                    </div>
                                                </div>
                                            ))}
                                            <Button type="button" variant="outline" size="sm" onClick={() => handleEditField('bullet_points', [...(editListing?.bullet_points || []), ''])}>+ Add Bullet</Button>
                                        </div>
                                    </div>
                                    {/* Backend Search Terms */}
                                    <div>
                                        <label className="font-semibold text-blue-700">Backend Search Terms</label>
                                        <textarea
                                            className="border rounded p-2 text-base w-full resize-vertical min-h-[48px] mt-2"
                                            value={editListing?.backend_search_terms || ''}
                                            maxLength={1000}
                                            onChange={e => handleEditField('backend_search_terms', e.target.value)}
                                            placeholder="Enter backend search terms..."
                                        />
                                    </div>
                                    {/* Keywords List */}
                                    <div>
                                        <label className="font-semibold text-blue-700">Keywords List</label>
                                        <textarea
                                            className="border rounded p-2 text-base w-full resize-vertical min-h-[48px] mt-2"
                                            value={Array.isArray(editListing?.keywords_list) ? editListing.keywords_list.join(', ') : (editListing?.keywords_list || '')}
                                            maxLength={1000}
                                            onChange={e => {
                                                const val = e.target.value;
                                                handleEditField('keywords_list', val.split(',').map(s => s.trim()));
                                            }}
                                            placeholder="Enter keywords, separated by commas..."
                                        />
                                    </div>
                                </div>
                                {/* Sticky Save/Cancel */}
                                <div className="fixed bottom-0 left-0 w-full bg-white border-t py-4 flex justify-between items-center z-20 px-8">
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handlePreviousListing}
                                            disabled={currentListingIndex <= 0}
                                            className="flex items-center gap-2"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                            Previous
                                        </Button>
                                        <span className="text-sm text-gray-500">
                                            {currentListingIndex + 1} of {getFilteredListings().length}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleNextListing}
                                            disabled={currentListingIndex >= getFilteredListings().length - 1}
                                            className="flex items-center gap-2"
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Button type="button" variant="outline" onClick={() => { setEditListing(null); setCurrentListingIndex(-1); }}>Cancel</Button>
                                        <Button type="button" onClick={handleSaveListing} disabled={isSavingListing}>{isSavingListing ? 'Saving...' : 'Save'}</Button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            // Table view
                            <div className="overflow-auto h-full">
                                {/* Filter Toggle Button */}
                                {/* Remove the old filter toggle button above the table */}
                                <table className="min-w-full border-separate border-spacing-0 text-base bg-white rounded-xl shadow-xl">
                                    <thead className="sticky top-0 z-10 bg-white">
                                        <tr>
                                            {listingsForFile[0] && Object.keys(listingsForFile[0])
                                                .filter(key => !['id', '_id', 'user_id', 'userId', 'file_id', 'fileId', 'raw_csv_source', 'rawCsvSource', 'processing'].includes(key))
                                                .map((key) => {
                                                    return (
                                                        <th
                                                            key={key}
                                                            className={`px-4 py-3 font-semibold text-left border-b bg-white min-w-[320px] w-[400px] sticky top-0`}
                                                        >
                                                            <span className="inline-flex items-center gap-0.5 align-middle">
                                                                {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                                {key === 'restricted_keywords' && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setShowOnlyWithRestrictedKeywords(v => !v)}
                                                                        className={`ml-1 p-0.5 rounded flex items-center justify-center ${showOnlyWithRestrictedKeywords ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-blue-500'}`}
                                                                        title={showOnlyWithRestrictedKeywords ? 'Show All' : 'Show Only With Restricted Keywords'}
                                                                        style={{ lineHeight: 0 }}
                                                                    >
                                                                        <FilterIcon size={15} style={{ verticalAlign: 'middle', display: 'inline-block' }} fill={showOnlyWithRestrictedKeywords ? '#2563eb' : 'none'} />
                                                                    </button>
                                                                )}
                                                            </span>
                                                        </th>
                                                    );
                                                })}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(showOnlyWithRestrictedKeywords
                                            ? listingsForFile.filter(listing => Array.isArray(listing.restricted_keywords) ? listing.restricted_keywords.length > 0 && listing.restricted_keywords.some((kw: string) => kw && kw.trim() !== '') : listing.restricted_keywords && listing.restricted_keywords.trim && listing.restricted_keywords.trim() !== '')
                                            : listingsForFile
                                        ).map((listing, idx) => (
                                            <tr
                                                key={listing._id || idx}
                                                className={`even:bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors`}
                                                onClick={async () => {
                                                    setIsListingDetailLoading(true);
                                                    try {
                                                        const data = await listingsApi.getListingById(listing._id);
                                                        const enriched = Array.isArray(data) ? data[0] : data;
                                                        setSelectedListing(enriched);
                                                        setEditListing(enriched);
                                                        const filteredListings = getFilteredListings();
                                                        const filteredIndex = filteredListings.findIndex(l => l._id === listing._id);
                                                        setCurrentListingIndex(filteredIndex >= 0 ? filteredIndex : idx);
                                                    } catch (error) {
                                                        toast({ title: 'Error', description: error.message || 'Failed to fetch listing details', variant: 'destructive' });
                                                    } finally {
                                                        setIsListingDetailLoading(false);
                                                    }
                                                }}
                                            >
                                                {Object.keys(listing)
                                                    .filter(key => !['id', '_id', 'user_id', 'userId', 'file_id', 'fileId', 'raw_csv_source', 'rawCsvSource', 'processing'].includes(key))
                                                    .map((key) => {
                                                        const isLong = ['product_title', 'product_description', 'bullet_points'].includes(key);
                                                        const value = listing[key];
                                                        return (
                                                            <td
                                                                key={key}
                                                                className={`px-4 py-3 align-top ${['asin', 'sku', '_id'].includes(key) ? 'font-mono text-xs' : 'text-base'} w-[400px] whitespace-pre-wrap`}
                                                                style={{ verticalAlign: 'top' }}
                                                            >
                                                                <div
                                                                    className={`${key === 'bullet_points' ? 'line-clamp-6' : 'line-clamp-3'} ${isLong ? 'text-gray-900' : ''}`}
                                                                    title={typeof value === 'string' ? value.replace(/<[^>]+>/g, '') : ''}
                                                                >
                                                                    {key === 'product_title' && typeof value === 'string'
                                                                        ? renderRedHighlights(value)
                                                                                                                : key === 'bullet_points' && Array.isArray(value)
                                            ? value.map((bp, i) => <div key={`${listing._id || 'no-id'}-table-bullet-${i}`}>{renderRedHighlights(bp)}</div>)
                                                                            : ['product_description'].includes(key)
                                                                                ? <span>{typeof value === 'string' ? parse(value) : Array.isArray(value) ? value.join(', ') : String(value ?? '')}</span>
                                                                                : Array.isArray(value)
                                                                                    ? value.join(', ')
                                                                                    : String(value ?? '')}
                                                                </div>
                                                            </td>
                                                        );
                                                    })}
                                            </tr>
                                        ))}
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
