import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Upload, FileText, RefreshCcw, Download, Loader2, X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { listingsApi, keyWordApi } from '@/lib/api';
import { generateAListerFilename } from '@/lib/utils';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CsvSource {
    filename: string;
    file_id: string;
    created_at?: string;
}

interface KeywordListing {
    _id: string;
    asin: string;
    sku: string;
    keywords_list: string[];
    product_title?: string;
    product_description?: string;
    backend_search_terms?: string;
    bullet_points?: string[];
}

const BulkKeywordOptimization = () => {
    const { toast } = useToast();
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [csvSources, setCsvSources] = useState<CsvSource[]>([]);
    const [fileProgress, setFileProgress] = useState<Record<string, { status: string }>>({});
    const [keywordsData, setKeywordsData] = useState<KeywordListing[]>([]);
    const [selectedFile, setSelectedFile] = useState<{ filename: string; fileId: string } | null>(null);
    const [isLoadingKeywords, setIsLoadingKeywords] = useState(false);
    const [visibleCount, setVisibleCount] = useState(10);
    const [visibleCsvCount, setVisibleCsvCount] = useState(5);

    // New state for modal/sheet functionality
    const [viewKeywordsModal, setViewKeywordsModal] = useState<{ open: boolean; filename: string | null }>({ open: false, filename: null });
    const [selectedListing, setSelectedListing] = useState<KeywordListing | null>(null);
    const [editListing, setEditListing] = useState<KeywordListing | null>(null);
    const [isSavingListing, setIsSavingListing] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);
    const [currentListingIndex, setCurrentListingIndex] = useState<number>(-1);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv'))) {
            setFile(selectedFile);
        } else {
            toast({
                title: 'Invalid file type',
                description: 'Please upload a CSV file.',
                variant: 'destructive',
            });
        }
    };

    // Upload CSV
    const processFile = async () => {
        if (!file) return;
        setIsProcessing(true);
        try {
            const response = await keyWordApi.uploadCsvKeywords(file);
            toast({
                title: 'Upload successful',
                description: `Processing ${response.total_listings} listings...`,
            });
            setFile(null);
            await refreshSourcesAndStatus();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to upload CSV',
                variant: 'destructive',
            });
        } finally {
            setIsProcessing(false);
        }
    };

    // Fetch CSV sources and statuses
    const refreshSourcesAndStatus = async () => {
        try {
            const sources = await listingsApi.getCsvSources();
            setCsvSources(sources.sources);
            const statusMap: Record<string, { status: string }> = {};
            for (const src of sources.sources) {
                const status = await listingsApi.getFileStatus(src.filename, src.file_id);
                console.log(`${src.file_id}:`+status.status)
                statusMap[src.file_id] = status;
            }
            setFileProgress(statusMap);
            console.log(statusMap)
        } catch (error) {
            console.error('Failed to refresh sources', error);
        }
    };

    // View keywords for selected file - now opens modal/sheet
    const openViewKeywords = async (filename: string, fileId: string) => {
        setViewKeywordsModal({ open: true, filename });
        setIsLoadingKeywords(true);
        setSelectedListing(null);
        setEditListing(null);
        setCurrentListingIndex(-1);
        try {
            const res = await listingsApi.getListingsByFilename(filename, fileId);
            if (!res || !Array.isArray(res.listings)) {
                throw new Error('Invalid response from server');
            }
            // Normalize the data to ensure consistent structure
            const normalizedListings = res.listings.map((listing: any) => ({
                _id: listing._id || listing.id,
                asin: listing.asin || '',
                sku: listing.sku || '',
                keywords_list: Array.isArray(listing.keywords_list) ? listing.keywords_list : [],
                product_title: listing.product_title || '',
                product_description: listing.product_description || '',
                backend_search_terms: listing.backend_search_terms || '',
                bullet_points: Array.isArray(listing.bullet_points) ? listing.bullet_points : [],
            }));
            setKeywordsData(normalizedListings);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to fetch keywords',
                variant: 'destructive',
            });
        } finally {
            setIsLoadingKeywords(false);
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
            await listingsApi.updateListing(editListing._id, editListing);
            toast({ title: 'Saved', description: 'Listing updated successfully.' });
            
            // Update the listings in the table
            setKeywordsData((prev) => prev.map(l => l._id === editListing._id ? editListing : l));
            setSelectedListing(editListing);
            // Keep the user in edit mode
            setEditListing(editListing);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to save listing', variant: 'destructive' });
        } finally {
            setIsSavingListing(false);
        }
    };

    // Navigate to next listing
    const handleNextListing = async () => {
        if (currentListingIndex < 0 || currentListingIndex >= keywordsData.length - 1) return;
        
        const nextIndex = currentListingIndex + 1;
        const nextListing = keywordsData[nextIndex];
        
        setIsNavigating(true);
        try {
            // Fetch fresh data for the next listing
            const freshData = await listingsApi.getListingById(nextListing._id);
            
            // Normalize the fresh data
            const normalizedListing = {
                ...freshData,
                keywords_list: Array.isArray(freshData.keywords_list) ? freshData.keywords_list : [],
                product_title: freshData.product_title || '',
                product_description: freshData.product_description || '',
                backend_search_terms: freshData.backend_search_terms || '',
                bullet_points: Array.isArray(freshData.bullet_points) ? freshData.bullet_points : [],
            };
            
            setSelectedListing(normalizedListing);
            setEditListing(normalizedListing);
            setCurrentListingIndex(nextIndex);
            
            // Update the listing in the cached array with fresh data
            setKeywordsData(prev => 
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

    // Navigate to previous listing
    const handlePreviousListing = async () => {
        if (currentListingIndex <= 0) return;
        
        const prevIndex = currentListingIndex - 1;
        const prevListing = keywordsData[prevIndex];
        
        setIsNavigating(true);
        try {
            // Fetch fresh data for the previous listing
            const freshData = await listingsApi.getListingById(prevListing._id);
            
            // Normalize the fresh data
            const normalizedListing = {
                ...freshData,
                keywords_list: Array.isArray(freshData.keywords_list) ? freshData.keywords_list : [],
                product_title: freshData.product_title || '',
                product_description: freshData.product_description || '',
                backend_search_terms: freshData.backend_search_terms || '',
                bullet_points: Array.isArray(freshData.bullet_points) ? freshData.bullet_points : [],
            };
            
            setSelectedListing(normalizedListing);
            setEditListing(normalizedListing);
            setCurrentListingIndex(prevIndex);
            
            // Update the listing in the cached array with fresh data
            setKeywordsData(prev => 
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

    // Download keywords-only CSV
    const downloadKeywordsOnly = async (filename: string) => {
        try {
            if (!keywordsData || keywordsData.length === 0) {
                toast({
                    title: 'No data to download',
                    description: 'Please load keywords data first.',
                    variant: 'destructive',
                });
                return;
            }
            
            // Create CSV with only the fields we want
            const csvContent = [
                ['ASIN', 'SKU', 'Product Title', 'Keywords List', 'Backend Search Terms'].join(','),
                ...keywordsData.map(listing => [
                    listing.asin || '',
                    listing.sku || '',
                    `"${(listing.product_title || '').replace(/"/g, '""')}"`,
                    `"${(listing.keywords_list?.join(', ') || '').replace(/"/g, '""')}"`,
                    `"${(listing.backend_search_terms || '').replace(/"/g, '""')}"`
                ].join(','))
            ].join('\n');
            
            // Create and download the CSV
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = generateAListerFilename(`keywords-only-${filename}`);
            a.click();
            window.URL.revokeObjectURL(url);
            
            toast({
                title: 'Download complete',
                description: `Keywords-only data from ${filename} has been downloaded.`,
            });
        } catch (error: any) {
            toast({
                title: 'Download failed',
                description: error.message || 'Failed to download CSV file',
                variant: 'destructive',
            });
        }
    };

    useEffect(() => {
        refreshSourcesAndStatus();
    }, []);

    return (
        <div className="space-y-6">
            {/* Upload Section */}
                                          <div>
                                <CardTitle className='text-3xl font-bold py-2'>Optimize keywords</CardTitle>
                                <CardDescription>
                                  AI-generated Keywords ready for export or further editing
                                </CardDescription>
                              </div>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Upload className="mr-2 h-5 w-5" /> Upload CSV for Keyword Generation
                    </CardTitle>
                </CardHeader>
                <CardContent>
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
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mt-4">
                            <div className="flex items-center space-x-2">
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
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    'Upload & Process'
                                )}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Uploaded Files */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center">
                                <FileText className="mr-2 h-5 w-5" /> Uploaded CSV Files
                            </CardTitle>
                            <CardDescription>Manage and view your uploaded keyword CSV files</CardDescription>
                        </div>
                        <Button onClick={refreshSourcesAndStatus} variant="outline">
                            <RefreshCcw className="h-4 w-4 mr-1" /> Refresh
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {csvSources.length === 0 ? (
                        <div className="text-center text-gray-500">No files uploaded yet</div>
                    ) : (
                        <div className="space-y-4">
                            {csvSources.slice(0, visibleCsvCount).map((src) => {
                                const progressInfo = fileProgress[src.file_id];
                                const isComplete = progressInfo?.status === 'completed';
                                return (
                                    <div
                                        key={src.file_id}
                                        className="flex items-center justify-between border p-3 rounded-lg"
                                    >
                                        <div>
                                            <p className="font-medium">{src.filename}</p>
                                            <p className="text-sm text-gray-500">
                                                {isComplete ? 'Processed' : 'Processing...'}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                 variant="default"
                                                disabled={!isComplete}
                                                onClick={() => openViewKeywords(src.filename, src.file_id)}
                                            >
                                                View Keywords
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={!isComplete}
                                                onClick={() => downloadKeywordsOnly(src.filename)}
                                            >
                                                <Download className="h-4 w-4 mr-1" /> Download
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    {visibleCsvCount < csvSources.length && (
                        <div className="flex justify-center mt-4">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setVisibleCsvCount((prev) => Math.min(prev + 5, csvSources.length))}
                            >
                                View More ({csvSources.length - visibleCsvCount} left)
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

                        {/* Keywords Modal/Sheet */}
            {viewKeywordsModal.open && (
                <div className="fixed inset-0 z-50 bg-white">
                    <div className="flex flex-col h-full w-full">
                        {/* Header */}
                        <div className="flex items-center justify-between bg-white px-8 py-6 border-b shadow-sm flex-shrink-0">
                            <div className="font-bold text-2xl text-gray-900">Keywords for {viewKeywordsModal.filename}</div>
                            <Button 
                                variant="ghost" 
                                size="lg" 
                                className="text-lg hover:bg-gray-100"
                                onClick={() => setViewKeywordsModal({ open: false, filename: null })}
                            >
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                                                 {/* Content */}
                         <div className="flex-1 flex flex-col bg-gray-50 min-h-0">
                        {isLoadingKeywords ? (
                                 <div className="flex items-center justify-center py-16">
                                     <div className="text-center">
                                         <Loader2 className="h-12 w-12 animate-spin text-secondary mx-auto mb-4" />
                                         <p className="text-lg text-gray-600">Loading keywords...</p>
                                     </div>
                                 </div>
                             ) : editListing ? (
                                 // Edit mode
                                 <div className="flex flex-col h-full">
                                     <div className="flex-1 overflow-y-auto">
                                         <div className="max-w-4xl mx-auto p-8 space-y-6">
                                            {/* Basic Info */}
                                            <div className="bg-white rounded-lg p-6 shadow-sm border">
                                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <Label htmlFor="asin" className="text-sm font-medium text-gray-700">ASIN</Label>
                                                        <Input
                                                            id="asin"
                                                            value={editListing.asin || ''}
                                                            onChange={(e) => handleEditField('asin', e.target.value)}
                                                            className="mt-2 h-11 text-base"
                                                            placeholder="Enter ASIN"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="sku" className="text-sm font-medium text-gray-700">SKU</Label>
                                                        <Input
                                                            id="sku"
                                                            value={editListing.sku || ''}
                                                            onChange={(e) => handleEditField('sku', e.target.value)}
                                                            className="mt-2 h-11 text-base"
                                                            placeholder="Enter SKU"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Product Title */}
                                            <div className="bg-white rounded-lg p-6 shadow-sm border">
                                                <Label htmlFor="title" className="text-sm font-medium text-gray-700">Product Title</Label>
                                                <Input
                                                    id="title"
                                                    value={editListing.product_title || ''}
                                                    onChange={(e) => handleEditField('product_title', e.target.value)}
                                                    className="mt-2 h-11 text-base"
                                                    placeholder="Enter product title"
                                                />
                            </div>

                                            {/* Keywords List - Main Focus */}
                                            <div className="bg-white rounded-lg p-6 shadow-sm border">
                                                <Label className="text-sm font-medium text-gray-700 mb-3 block">Keywords List</Label>
                                                <p className="text-xs text-gray-500 mb-4">Add, edit, or remove keywords for this product</p>
                                                <div className="space-y-3">
                                                    {editListing.keywords_list?.map((keyword, index) => (
                                                        <div key={index} className="flex gap-3 items-center">
                                                            <Input
                                                                value={keyword}
                                                                onChange={(e) => {
                                                                    const newKeywords = [...(editListing.keywords_list || [])];
                                                                    newKeywords[index] = e.target.value;
                                                                    handleEditField('keywords_list', newKeywords);
                                                                }}
                                                                placeholder={`Keyword ${index + 1}`}
                                                                className="flex-1 h-11 text-base"
                                                            />
                                        <Button
                                                                type="button"
                                                                variant="outline"
                                            size="sm"
                                                                onClick={() => {
                                                                    const newKeywords = editListing.keywords_list?.filter((_, i) => i !== index) || [];
                                                                    handleEditField('keywords_list', newKeywords);
                                                                }}
                                                                className="h-11 px-4 hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                                                                         <Button
                                                         type="button"
                                            variant="outline"
                                                         onClick={() => {
                                                             const newKeywords = [...(editListing.keywords_list || []), ''];
                                                             handleEditField('keywords_list', newKeywords);
                                                         }}
                                                         className="w-full h-11 border-dashed border-2 hover:border-secondary hover:bg-secondary/10 text-secondary"
                                                     >
                                                         + Add New Keyword
                                        </Button>
                                                </div>
                                            </div>

                                            {/* Backend Search Terms */}
                                            <div className="bg-white rounded-lg p-6 shadow-sm border">
                                                <Label htmlFor="backend_terms" className="text-sm font-medium text-gray-700">Backend Search Terms</Label>
                                                <p className="text-xs text-gray-500 mb-2">Terms used for internal search and categorization</p>
                                                <Input
                                                    id="backend_terms"
                                                    value={editListing.backend_search_terms || ''}
                                                    onChange={(e) => handleEditField('backend_search_terms', e.target.value)}
                                                    className="mt-2 h-11 text-base"
                                                    placeholder="Enter backend search terms"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Sticky Navigation Bar */}
                                    <div className="bg-white border-t py-6 flex justify-between items-center px-8 shadow-lg flex-shrink-0">
                                        <div className="flex items-center gap-4">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => { 
                                                    setEditListing(null); 
                                                    setCurrentListingIndex(-1); 
                                                }}
                                                className="flex items-center gap-2 h-12 px-6"
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                                Back to List
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handlePreviousListing}
                                                disabled={currentListingIndex <= 0 || isNavigating}
                                                className="flex items-center gap-2 h-12 px-6"
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                                {isNavigating ? 'Loading...' : 'Previous'}
                                            </Button>
                                            <span className="text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
                                                {currentListingIndex + 1} of {keywordsData.length}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleNextListing}
                                                disabled={currentListingIndex >= keywordsData.length - 1 || isNavigating}
                                                className="flex items-center gap-2 h-12 px-6"
                                            >
                                                {isNavigating ? 'Loading...' : 'Next'}
                                                <ChevronRight className="h-5 w-5" />
                                            </Button>
                                        </div>
                                        <div className="flex items-center gap-4">
                                                                                         <Button 
                                                 type="button" 
                                                 onClick={handleSaveListing} 
                                                 disabled={isSavingListing}
                                                 className="h-12 px-8 bg-secondary hover:bg-secondary/80 text-white font-semibold"
                                             >
                                                 {isSavingListing ? 'Saving...' : 'Save Changes'}
                                             </Button>
                                        </div>
                                    </div>
                            </div>
                        ) : (
                                // Table view
                                <div className="flex-1 flex flex-col bg-white overflow-hidden">
                                    <div className="p-8 overflow-y-auto">
                                        <div className="mb-6">
                                            <h3 className="text-xl font-semibold text-gray-900 mb-2">All Keywords</h3>
                                            <p className="text-gray-600">Click on any row to edit the listing</p>
                                        </div>
                                        <div className="overflow-auto rounded-lg border border-gray-200 shadow-sm">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50 sticky top-0">
                                                    <tr>
                                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[120px]">ASIN</th>
                                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[120px]">SKU</th>
                                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[300px]">Product Title</th>
                                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[400px]">Keywords List</th>
                                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[250px]">Backend Search Terms</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {keywordsData.map((listing, idx) => (
                                                        <tr
                                                            key={listing._id || idx}
                                                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                                                            onClick={() => {
                                                                setSelectedListing(listing);
                                                                setEditListing(listing);
                                                                setCurrentListingIndex(idx);
                                                            }}
                                                        >
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                                                {listing.asin || '-'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                                                {listing.sku || '-'}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-900 max-w-[300px]">
                                                                <div className="line-clamp-2">
                                                                    {listing.product_title || '-'}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-900 max-w-[400px]">
                                                                <div className="line-clamp-2">
                                                                    {listing.keywords_list?.join(', ') || '-'}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-900 max-w-[250px]">
                                                                <div className="line-clamp-2">
                                                                    {listing.backend_search_terms || '-'}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                            </div>
                        )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BulkKeywordOptimization;
