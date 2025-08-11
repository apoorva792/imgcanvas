import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Upload, FileText, RefreshCcw, Download, Loader2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { listingsApi, keyWordApi } from '@/lib/api';

interface CsvSource {
    filename: string;
    file_id: string;
    created_at?: string;
}

interface KeywordListing {
    asin: string;
    sku: string;
    keywords_list: string[];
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

    // View keywords for selected file (frontend pagination)
    // Inside openViewKeywords - reset visibleCount when new file is opened
    const openViewKeywords = async (filename: string, fileId: string) => {
        setSelectedFile({ filename, fileId });
        setIsLoadingKeywords(true);
        try {
            const res = await listingsApi.getListingsByFilename(filename, fileId);
            if (!res || !Array.isArray(res.listings)) {
                throw new Error('Invalid response from server');
            }
            setKeywordsData(res.listings);
            setVisibleCount(10); // show first 10 only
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
                                                variant="secondary"
                                                disabled={!isComplete}
                                                onClick={() => openViewKeywords(src.filename, src.file_id)}
                                            >
                                                View Keywords
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={!isComplete}
                                                onClick={() =>
                                                    listingsApi.downloadCsvById(src.filename, src.file_id)
                                                }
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

            {/* Keywords Table with Frontend Pagination */}
            {selectedFile && (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Keywords for {selectedFile.filename}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoadingKeywords ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                            </div>
                        ) : keywordsData.length > 0 ? (
                            <div className="flex flex-col gap-4">
                                <Table id="keywords-table">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ASIN</TableHead>
                                            <TableHead>SKU</TableHead>
                                            <TableHead>Keywords</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {keywordsData.slice(0, visibleCount).map((listing, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell>{listing.asin}</TableCell>
                                                <TableCell>{listing.sku}</TableCell>
                                                <TableCell>{listing.keywords_list?.join(', ')}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>

                                {visibleCount < keywordsData.length && (
                                    <div className="flex justify-center mt-4">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setVisibleCount((prev) => Math.min(prev + 10, keywordsData.length))}
                                        >
                                            View More ({keywordsData.length - visibleCount} left)
                                        </Button>
                                    </div>
                                )}

                            </div>
                        ) : (
                            <div className="text-center text-gray-500 py-4">
                                No keywords found for this file.
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default BulkKeywordOptimization;
