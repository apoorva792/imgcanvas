import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, AlertCircle, FileText, RefreshCcw, Trash2, X, Filter as FilterIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { listingsApi } from '@/lib/api';
import { Progress } from '@/components/ui/progress';
import { useWebSocket } from '@/contexts/WebSocketContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import parse, { domToReact } from 'html-react-parser';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useTrackedClick, TrackedButton } from '../components/ButtonTracker';
import { trackError } from '../components/ButtonTracker';
import HelpDialog from './HelpDialog';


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
        domNode.attribs &&
        domNode.attribs.style
      ) {
        const style = domNode.attribs.style;
        // Check for various red color formats
        if (style.includes('color:red') || 
            style.includes('color: red') || 
            style.includes('color:#ff0000') ||
            style.includes('color: #ff0000') ||
            style.includes('color:rgb(255,0,0)') ||
            style.includes('color: rgb(255,0,0)')) {
          // Use domToReact for children to preserve nested structure
          return <span style={{ color: 'red' }}>{domToReact(domNode.children as any)}</span>;
        }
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


export const BulkOptimization = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fakeProgressMap, setFakeProgressMap] = React.useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [optimizedListings, setOptimizedListings] = useState<OptimizedListing[]>([]);
  const [csvSources, setCsvSources] = useState<CsvSource[]>([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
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
  const [isNavigating, setIsNavigating] = useState(false);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const filesPerPage = 5;
  const [visibleCount, setVisibleCount] = useState(5);
  const [showOnlyWithRestrictedKeywords, setShowOnlyWithRestrictedKeywords] = useState(false);
  const [currentListingIndex, setCurrentListingIndex] = useState<number>(-1);
  const trackClick = useTrackedClick();
  const [isShowHelp, setShowHelp] = useState(false);
  const [originalListingIndex, setOriginalListingIndex] = useState<number>(-1);

  // Get filtered listings based on current filter - memoized for performance
  const filteredListings = useMemo(() => {
    return showOnlyWithRestrictedKeywords
      ? listingsForFile.filter(listing => {
          const keywords = listing.restricted_keywords;
          if (Array.isArray(keywords)) {
            return keywords.length > 0 && keywords.some((kw: string) => kw && kw.trim() !== '');
          }
          return keywords && typeof keywords === 'string' && keywords.trim() !== '';
        })
      : listingsForFile;
  }, [listingsForFile, showOnlyWithRestrictedKeywords]);

  // Reset current listing index when filter changes
  useEffect(() => {
    if (currentListingIndex >= 0) {
      if (currentListingIndex >= filteredListings.length) {
        setCurrentListingIndex(-1);
        setOriginalListingIndex(-1);
        setEditListing(null);
        setSelectedListing(null);
      }
    }
  }, [filteredListings, currentListingIndex, showOnlyWithRestrictedKeywords]);

  // Force ReactQuill to update when editListing changes
  useEffect(() => {
    if (editListing) {
      console.log('editListing changed, bullet points:', editListing.bullet_points);
    }
  }, [editListing]);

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

  // Combine both API responses into a single mapping function
  const refreshSourcesAndMap = async () => {
    try {
      console.log('Fetching CSV sources...');
      const sourcesResp = await listingsApi.getCsvSources();
      console.log('CSV sources response:', sourcesResp);
      
      const listingsResp = await listingsApi.getAllListings();
      console.log('Listings response:', listingsResp);
      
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
      
      console.log('Setting CSV sources:', sourcesResp.sources);
      setCsvSources(sourcesResp.sources);
      setListingMap(map);
      return map;
    } catch (error) {
      console.error('Error in refreshSourcesAndMap:', error);
      return {};
    }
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

  // Load CSV sources on component mount
  useEffect(() => {
    setIsLoadingSources(true);
    refreshSourcesAndMap().finally(() => {
      setIsLoadingSources(false);
    });
  }, []);

  // Fetch status for all files once on mount or when csvSources or listingMap change
  useEffect(() => {
    if (csvSources.length > 0) {
      csvSources.forEach(async (source) => {
        if (!source.filename || !source.file_id) return;
        const fileKey = createFileKey(source.filename, source.file_id);
        try {
          const status = await listingsApi.getFileStatus(source.filename, source.file_id);
          setFileProgress((prev) => ({ ...prev, [fileKey]: status }));
        } catch { }
      });
    }
  }, [csvSources, listingMap]);

  // Subscribe to WebSocket for task_completed
  React.useEffect(() => {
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
          trackError(error, { location: 'FetchStatusByWebSocketConnection', type: 'Bulk Optimization CSV' });
          console.error('Failed to fetch file status after task_completed:', error);
        }
      }
    });

    return unsubscribe;
  }, [addListener]);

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
      trackError(error, { location: 'processFile', type: 'Bulk Optimization CSV' });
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
      trackError(error, { location: 'downloadAllCsv', type: 'Bulk Optimization CSV' });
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
        const fileIds = findFileIds(filename, listingMap);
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
        // Get latest status before blocking download
        try {
          const latestStatus = await listingsApi.getFileStatus(filename, targetFileId);
          if (latestStatus.processed !== latestStatus.total) {
            toast({
              title: 'Processing not complete',
              description: 'Please wait until all listings are processed.',
              variant: 'destructive',
            });
            return;
          }
        } catch (error) {
          toast({
            title: 'Status check failed',
            description: 'Unable to verify processing status.',
            variant: 'destructive',
          });
          return;
        }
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
      trackError(error, { location: 'downloadCsvByFilename', type: 'Bulk Optimization CSV' });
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
      // Use existing listingMap instead of refreshing
      const fileIds = findFileIds(filename, listingMap);
      if (!fileIds || fileIds.length === 0) {
        toast({ title: 'Delete failed', description: 'File ID not found for this filename. Please refresh and try again.', variant: 'destructive' });
        return;
      }
      targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
    }

    try {
      await listingsApi.deleteListing(targetFileId);
      toast({ title: 'Deleted', description: `${filename} deleted.` });
      await refreshSourcesAndMap();
    } catch (error: any) {
      trackError(error, { location: 'handleDeleteListing', type: 'Bulk Optimization CSV' });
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
        // Use existing listingMap instead of refreshing
        const fileIds = findFileIds(filename, listingMap);
        if (!fileIds || fileIds.length === 0) {
          toast({ title: 'Error', description: 'File ID not found for this filename. Please refresh and try again.', variant: 'destructive' });
          setListingsForFile([]);
          return;
        }
        targetFileId = fileIds[fileIds.length - 1]; // Use the most recent fileId
      }
             const res = await listingsApi.getListingsByFilename(filename, targetFileId);
             // Normalize listing structure on load with proper bullet points handling
             const normalizedListings = (res.listings || []).map((l: any) => ({
               ...l,
               bullet_points: Array.isArray(l.bullet_points) 
                 ? l.bullet_points.map(bp => typeof bp === 'string' ? bp : String(bp || ''))
                 : typeof l.bullet_points === 'string' 
                   ? [l.bullet_points]
                   : [],
               product_title: l.product_title || '',
               product_description: l.product_description || '',
               backend_search_terms: l.backend_search_terms || '',
               keywords_list: Array.isArray(l.keywords_list) ? l.keywords_list : [],
               restricted_keywords: l.restricted_keywords || [],
             }));
       setListingsForFile(normalizedListings);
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
        product_title: editListing.product_title ? stripHtml(editListing.product_title).trim() : '',
        bullet_points: Array.isArray(editListing.bullet_points)
          ? editListing.bullet_points.map((bp: string) => stripHtml(bp).trim()).filter(bp => bp.length > 0)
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
      
      // Update the filtered index if the listing is no longer in the filtered list
      const updatedListing = { ...editListing, ...updateData };
      const stillInFiltered = showOnlyWithRestrictedKeywords ? 
        (Array.isArray(updatedListing.restricted_keywords) && updatedListing.restricted_keywords.length > 0 && updatedListing.restricted_keywords.some((kw: string) => kw && kw.trim() !== '')) ||
        (typeof updatedListing.restricted_keywords === 'string' && updatedListing.restricted_keywords.trim() !== '') :
        true;
      
      if (!stillInFiltered && showOnlyWithRestrictedKeywords) {
        // If the listing is no longer in the filtered list, reset the filtered index
        setCurrentListingIndex(-1);
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to save listing', variant: 'destructive' });
    } finally {
      setIsSavingListing(false);
    }
  };

  // Navigate to next listing with fresh data fetch
  const handleNextListing = async () => {
    if (currentListingIndex < 0 || currentListingIndex >= filteredListings.length - 1) return;
    
    const nextIndex = currentListingIndex + 1;
    const nextListing = filteredListings[nextIndex];
    
    setIsNavigating(true);
    try {
      // Fetch fresh data for the next listing
      console.log('Fetching fresh data for listing:', nextListing._id);
      const freshData = await listingsApi.getListingById(nextListing._id);
      console.log('Fresh data received:', freshData);
      
      // Normalize the fresh data with proper bullet points handling
      const normalizedListing = {
        ...freshData,
        bullet_points: Array.isArray(freshData.bullet_points) 
          ? freshData.bullet_points.map(bp => typeof bp === 'string' ? bp : String(bp || ''))
          : typeof freshData.bullet_points === 'string' 
            ? [freshData.bullet_points]
            : [],
        product_title: freshData.product_title || '',
        product_description: freshData.product_description || '',
        backend_search_terms: freshData.backend_search_terms || '',
        keywords_list: Array.isArray(freshData.keywords_list) ? freshData.keywords_list : [],
        restricted_keywords: freshData.restricted_keywords || [],
      };
      
      console.log('Normalized listing bullet points:', normalizedListing.bullet_points);
      
      // Update state directly - no need for complex state resets
      setSelectedListing(normalizedListing);
      setEditListing(normalizedListing);
      setCurrentListingIndex(nextIndex);
      
      // Update the listing in the cached array with fresh data
      setListingsForFile(prev => 
        prev.map(l => l._id === nextListing._id ? normalizedListing : l)
      );
      
    } catch (error) {
      console.error('Failed to fetch fresh listing data:', error);
      // Fallback to cached data if fetch fails
      setSelectedListing(nextListing);
      setEditListing(nextListing);
      setCurrentListingIndex(nextIndex);
    } finally {
      setIsNavigating(false);
    }
  };

  // Navigate to previous listing with fresh data fetch
  const handlePreviousListing = async () => {
    if (currentListingIndex <= 0) return;
    
    const prevIndex = currentListingIndex - 1;
    const prevListing = filteredListings[prevIndex];
    
    setIsNavigating(true);
    try {
      // Fetch fresh data for the previous listing
      console.log('Fetching fresh data for listing:', prevListing._id);
      const freshData = await listingsApi.getListingById(prevListing._id);
      console.log('Fresh data received:', freshData);
      
      // Normalize the fresh data with proper bullet points handling
      const normalizedListing = {
        ...freshData,
        bullet_points: Array.isArray(freshData.bullet_points) 
          ? freshData.bullet_points.map(bp => typeof bp === 'string' ? bp : String(bp || ''))
          : typeof freshData.bullet_points === 'string' 
            ? [freshData.bullet_points]
            : [],
        product_title: freshData.product_title || '',
        product_description: freshData.product_description || '',
        backend_search_terms: freshData.backend_search_terms || '',
        keywords_list: Array.isArray(freshData.keywords_list) ? freshData.keywords_list : [],
        restricted_keywords: freshData.restricted_keywords || [],
      };
      
      console.log('Normalized listing bullet points:', normalizedListing.bullet_points);
      
      // Update state directly - no need for complex state resets
      setSelectedListing(normalizedListing);
      setEditListing(normalizedListing);
      setCurrentListingIndex(prevIndex);
      
      // Update the listing in the cached array with fresh data
      setListingsForFile(prev => 
        prev.map(l => l._id === prevListing._id ? normalizedListing : l)
      );
      
    } catch (error) {
      console.error('Failed to fetch fresh listing data:', error);
      // Fallback to cached data if fetch fails
      setSelectedListing(prevListing);
      setEditListing(prevListing);
      setCurrentListingIndex(prevIndex);
    } finally {
      setIsNavigating(false);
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

  // Reset visibleCount to 5 when csvSources changes
  useEffect(() => {
    setVisibleCount(5);
  }, [csvSources]);

  // Add keyboard navigation
  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      if (!editListing) return;

      if (event.key === 'ArrowRight' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        await handleNextListing();
      } else if (event.key === 'ArrowLeft' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        await handlePreviousListing();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [editListing, handleNextListing, handlePreviousListing, filteredListings]);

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

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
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
            <label
              htmlFor="csv-upload"
              className="cursor-pointer"
              onClick={() =>
                trackClick('csv_upload_click', {
                  location: 'FileUploadCard',
                  purpose: 'Uploading CSV data'
                })
              }
            >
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
               <div className="text-xs text-gray-500 mb-2">
                 Debug: csvSources length = {csvSources.length}
               </div>
               {csvSources.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Your Uploaded Files</h3>
                <Button onClick={downloadAllCsv} className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Download All Enriched</span>
                </Button>
              </div>

              <div className="grid gap-4">
                {paginatedSources.map((source) => {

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
                        <TrackedButton
                          trackingName="download_enriched_csv"
                          trackingContext={{
                            fileName: source.filename,
                            fileId: source.file_id,
                            section: 'EnrichmentTable'
                          }}
                          onClick={() => downloadCsvByFilename(source.filename, source.file_id)}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2"
                          disabled={!isComplete}
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Enriched</span>
                        </TrackedButton>
                        <TrackedButton
                          trackingName="view_listings_click"
                          trackingContext={{
                            fileName: source.filename,
                            fileId: source.file_id,
                            section: 'EnrichmentTable'
                          }}
                          onClick={() => openViewListings(source.filename, source.file_id)}
                          variant="secondary"
                          size="sm"
                          className="flex items-center space-x-2"
                          disabled={!isComplete}
                        >
                          <FileText className="h-4 w-4" />
                          <span>View Listings</span>
                        </TrackedButton>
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
            {isLoadingListings ? (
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
                        key={`title-${editListing?._id}-${editListing?.product_title?.substring(0, 10)}`}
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
                      key={`desc-${editListing?._id}-${editListing?.product_description?.substring(0, 10)}`}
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
                        <div key={`${editListing?._id}-bullet-${idx}-${bp?.substring(0, 10)}`} className="w-full">
                          {editListing ? (
                            <ReactQuill
                              key={`quill-${editListing?._id}-${idx}-${bp?.substring(0, 10)}`}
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
                      disabled={currentListingIndex <= 0 || isNavigating}
                      className="flex items-center gap-2"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      {isNavigating ? 'Loading...' : 'Previous'}
                    </Button>
                    <span className="text-sm text-gray-500">
                      {currentListingIndex + 1} of {filteredListings.length}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleNextListing}
                      disabled={currentListingIndex >= filteredListings.length - 1 || isNavigating}
                      className="flex items-center gap-2"
                    >
                      {isNavigating ? 'Loading...' : 'Next'}
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-4">
                    <Button type="button" variant="outline" onClick={() => { setEditListing(null); setCurrentListingIndex(-1); setOriginalListingIndex(-1); }}>Cancel</Button>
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
                              className={`px-4 py-3 font-semibold text-left border-b bg-white ${['asin', 'sku', '_id'].includes(key) ? 'w-[120px] font-mono' : key === 'product_title' ? 'min-w-[220px] w-[300px]' : key === 'product_description' ? 'min-w-[320px] w-[400px]' : key === 'bullet_points' ? 'min-w-[320px] w-[400px]' : 'min-w-[120px]'} sticky top-0`}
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
                    {filteredListings.map((listing, idx) => (
                      <tr
                        key={listing._id || idx}
                        className={`even:bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors`}
                        onClick={() => {
                          console.log('Table row clicked, listing bullet points:', listing.bullet_points);
                          // Use the table data directly instead of making another API call
                          // This ensures data consistency between table and edit view
                          setSelectedListing(listing);
                          setEditListing(listing); // Immediately enter edit mode
                          // Find the correct index in the filtered list
                          const filteredIndex = filteredListings.findIndex(l => l._id === listing._id);
                          // Only set index if found in filtered list, otherwise reset
                          setCurrentListingIndex(filteredIndex >= 0 ? filteredIndex : 0);
                          // Also set the original index for reference
                          const originalIndex = listingsForFile.findIndex(l => l._id === listing._id);
                          setOriginalListingIndex(originalIndex >= 0 ? originalIndex : 0);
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
                                className={`px-4 py-3 align-top ${['asin', 'sku', '_id'].includes(key) ? 'font-mono text-xs' : 'text-base'} max-w-[400px] whitespace-pre-wrap`}
                                style={{ verticalAlign: 'top' }}
                              >
                                <div
                                  className={`line-clamp-3 ${isLong ? 'text-gray-900' : ''}`}
                                  title={typeof value === 'string' ? value.replace(/<[^>]+>/g, '') : ''}
                                >
                                  {key === 'product_title' && typeof value === 'string'
                                    ? renderRedHighlights(value)
                                    : key === 'bullet_points' && Array.isArray(value)
                                      ? value.map((bp, i) => <div key={i}>{renderRedHighlights(bp)}</div>)
                                      : ['product_description'].includes(key)
                                        ? <span>{typeof value === 'string' ? parse(value) : Array.isArray(value) ? value.join(', ') : String(value ?? '')}</span>
                                        : value}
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
      <HelpDialog isOpen={isShowHelp} onClose={() => setShowHelp(false)} from={"Bulk"}/>
    </div>
  );
};
