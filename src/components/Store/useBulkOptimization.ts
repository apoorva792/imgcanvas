import { create } from 'zustand';
import { listingsApi } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useWebSocket } from '@/contexts/WebSocketContext';
import { generateAListerFilename } from '@/lib/utils';

// ---------- Helpers ----------
export const stripHtml = (html: string) => {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

export const createFileKey = (filename: string, fileId: string) => `${filename}_${fileId}`;
export const extractFilenameFromKey = (fileKey: string) => fileKey.split('_').slice(0, -1).join('_');
export const extractFileIdFromKey = (fileKey: string) => fileKey.split('_').pop() || '';

export const findFileIds = (filename: string, map: Record<string, string[]>) => {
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

// ---------- Types ----------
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

interface FileProgress {
  processed: number;
  total: number;
  status: string;
}

interface BulkOptimizationStore {
  file: File | null;
  isProcessing: boolean;
  optimizedListings: OptimizedListing[];
  csvSources: CsvSource[];
  listingMap: Record<string, string[]>;
  fileProgress: Record<string, FileProgress>;
  fakeProgressMap: Record<string, number>;
  uploadingFileKey: string | null;
  listingsForFile: any[];
  isLoadingListings: boolean;
  selectedListing: any | null;
  editListing: any | null;
  isSavingListing: boolean;

  // Actions
  setFile: (file: File | null) => void;
  refreshSourcesAndMap: () => Promise<Record<string, string[]>>;
  processFile: () => Promise<void>;
  downloadAllCsv: () => Promise<void>;
  downloadCsvByFilename: (filename: string, fileId?: string) => Promise<void>;
  downloadSampleTemplate: () => void;
  handleDeleteListing: (filename: string, fileId?: string) => Promise<void>;
  openViewListings: (filename: string, fileId?: string) => Promise<void>;
  handleEditField: (field: string, value: any) => void;
  handleSaveListing: () => Promise<void>;
  handleNextListing: () => Promise<void>;
  handlePreviousListing: () => Promise<void>;
  setFakeProgress: (fileKey: string, value: number) => void;
}

// ---------- Store ----------
export const useBulkOptimizationStore = create<BulkOptimizationStore>((set, get) => ({
  file: null,
  isProcessing: false,
  optimizedListings: [],
  csvSources: [],
  listingMap: {},
  fileProgress: {},
  fakeProgressMap: {},
  uploadingFileKey: null,
  listingsForFile: [],
  isLoadingListings: false,
  selectedListing: null,
  editListing: null,
  isSavingListing: false,

  setFile: (file) => set({ file }),

  refreshSourcesAndMap: async () => {
    const sourcesResp = await listingsApi.getCsvSources();
    const listingsResp = await listingsApi.getAllListings();
    const map: Record<string, string[]> = {};

    sourcesResp.sources.forEach((src: any) => {
      if (src.filename && src.file_id) {
        map[createFileKey(src.filename, src.file_id)] = [src.file_id];
      }
    });

    listingsResp.listings?.forEach((listing: any) => {
      if (listing.filename && listing._id) {
        const key = createFileKey(listing.filename, listing._id);
        if (!map[key]) map[key] = [listing._id];
      }
    });

    set({ csvSources: sourcesResp.sources, listingMap: map });
    return map;
  },

  processFile: async () => {
    const { file, refreshSourcesAndMap } = get();
    if (!file) return;
    set({ isProcessing: true });
    try {
      const response = await listingsApi.uploadCsv(file);
      toast({ title: 'Upload successful!', description: `Uploaded ${response.total_listings} listings.` });

      const newMap = await refreshSourcesAndMap();
      const newFileIds = findFileIds(file.name, newMap);
      if (newFileIds?.length) {
        const newFileId = newFileIds[newFileIds.length - 1];
        const fileKey = createFileKey(file.name, newFileId);
        set({ uploadingFileKey: fileKey });
        const status = await listingsApi.getFileStatus(file.name, newFileId);
        set((state) => ({ fileProgress: { ...state.fileProgress, [fileKey]: status } }));
      }
      set({ file: null });
    } catch (error: any) {
      toast({ title: 'Upload failed', description: error.message || 'Failed to upload', variant: 'destructive' });
    } finally {
      set({ isProcessing: false });
    }
  },

  downloadAllCsv: async () => {
    try {
      const blob = await listingsApi.downloadAllCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generateAListerFilename('all-enriched-listings');
      a.click();
      window.URL.revokeObjectURL(url);
      toast({ title: 'Download complete', description: 'All enriched listings have been downloaded.' });
    } catch (error: any) {
      toast({ title: 'Download failed', description: error.message || 'Failed to download', variant: 'destructive' });
    }
  },

  downloadCsvByFilename: async (filename, fileId) => {
    const { refreshSourcesAndMap, fileProgress } = get();
    try {
      let targetFileId = fileId;
      if (!targetFileId) {
        const newMap = await refreshSourcesAndMap();
        const fileIds = findFileIds(filename, newMap);
        if (!fileIds?.length) {
          toast({ title: 'Download failed', description: 'File ID not found', variant: 'destructive' });
          return;
        }
        targetFileId = fileIds[fileIds.length - 1];
      }
      const fileKey = createFileKey(filename, targetFileId);
      const progress = fileProgress[fileKey];
      if (!progress || progress.processed !== progress.total) {
        toast({ title: 'Processing not complete', description: 'Please wait until processing is complete.', variant: 'destructive' });
        return;
      }

      const blob = await listingsApi.downloadCsvById(filename, targetFileId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generateAListerFilename(`enriched-${filename}`);
      a.click();
      window.URL.revokeObjectURL(url);
      toast({ title: 'Download complete', description: `Downloaded enriched ${filename}.` });
    } catch (error: any) {
      toast({ title: 'Download failed', description: error.message || 'Failed to download CSV', variant: 'destructive' });
    }
  },

  downloadSampleTemplate: () => {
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
  },

  handleDeleteListing: async (filename, fileId) => {
    const { refreshSourcesAndMap } = get();
    let targetFileId = fileId;
    if (!targetFileId) {
      const newMap = await refreshSourcesAndMap();
      const fileIds = findFileIds(filename, newMap);
      if (!fileIds?.length) return;
      targetFileId = fileIds[fileIds.length - 1];
    }

    try {
      await listingsApi.deleteListing(targetFileId);
      toast({ title: 'Deleted', description: `${filename} deleted.` });
      await refreshSourcesAndMap();
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.message || 'Failed to delete listing', variant: 'destructive' });
    }
  },

  openViewListings: async (filename, fileId) => {
    set({ isLoadingListings: true, selectedListing: null, editListing: null });
    try {
      let targetFileId = fileId;
      if (!targetFileId) {
        let fileIds = findFileIds(filename, get().listingMap);
        if (!fileIds?.length) {
          const newMap = await get().refreshSourcesAndMap();
          fileIds = findFileIds(filename, newMap);
        }
        if (!fileIds?.length) {
          toast({ title: 'Error', description: 'File ID not found', variant: 'destructive' });
          set({ listingsForFile: [] });
          return;
        }
        targetFileId = fileIds[fileIds.length - 1];
      }
      const res = await listingsApi.getListingsByFilename(filename, targetFileId);
      set({ listingsForFile: res.listings || [] });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to fetch listings', variant: 'destructive' });
      set({ listingsForFile: [] });
    } finally {
      set({ isLoadingListings: false });
    }
  },

  handleEditField: (field, value) => set((state) => ({ editListing: { ...state.editListing, [field]: value } })),

  handleSaveListing: async () => {
    const { editListing, listingsForFile } = get();
    if (!editListing || !editListing._id) return;
    set({ isSavingListing: true });
    try {
      const updateData = {
        ...editListing,
        product_title: editListing.product_title ? stripHtml(editListing.product_title) : '',
        bullet_points: Array.isArray(editListing.bullet_points)
          ? editListing.bullet_points.map((bp: string) => stripHtml(bp))
          : [],
      };
      await listingsApi.updateListing(editListing._id, updateData);
      toast({ title: 'Saved', description: 'Listing updated successfully.' });

      set({
        listingsForFile: listingsForFile.map((l) => (l._id === editListing._id ? { ...editListing, ...updateData } : l)),
        selectedListing: { ...editListing, ...updateData },
        editListing: { ...editListing, ...updateData },
      });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to save listing', variant: 'destructive' });
    } finally {
      set({ isSavingListing: false });
    }
  },

  handleNextListing: async () => {
    const { listingsForFile, selectedListing } = get();
    const currentIndex = listingsForFile.findIndex((l) => l._id === selectedListing?._id);
    const nextIndex = currentIndex + 1;
    if (nextIndex < listingsForFile.length) {
      try {
        const nextListing = listingsForFile[nextIndex];
        const data = await listingsApi.getListingById(nextListing._id);
        const enriched = Array.isArray(data) ? data[0] : data;
        set({ selectedListing: enriched, editListing: enriched });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'Failed to fetch next listing', variant: 'destructive' });
      }
    }
  },

  handlePreviousListing: async () => {
    const { listingsForFile, selectedListing } = get();
    const currentIndex = listingsForFile.findIndex((l) => l._id === selectedListing?._id);
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      try {
        const prevListing = listingsForFile[prevIndex];
        const data = await listingsApi.getListingById(prevListing._id);
        const enriched = Array.isArray(data) ? data[0] : data;
        set({ selectedListing: enriched, editListing: enriched });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'Failed to fetch previous listing', variant: 'destructive' });
      }
    }
  },

  setFakeProgress: (fileKey, value) => set((state) => ({
    fakeProgressMap: { ...state.fakeProgressMap, [fileKey]: value },
  })),
}));
