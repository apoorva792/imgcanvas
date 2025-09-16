import { useState, useEffect } from 'react';
import { Search, Grid3X3, List, Upload, Eye, ChevronDown, Star } from 'lucide-react';
import { listingsApi } from '@/lib/api';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

type CsvSource = { file: string; dates: string[]; file_id: string };

export const ProductManagementUI = () => {
    const navigate = useNavigate();

    const [filters, setFilters] = useState(() => {
        const saved = localStorage.getItem("manage-product-filters");

        return saved ? JSON.parse(saved) : {
            csvFile: "all",
            dateRange: "All dates",
            page: 1,
            priceRange: { min: '', max: '' },
            category: 'All categories',
            enhancementStatus: {
                enhanced: true,
                pending: true,
                notEnhanced: true
            }
        };
    });

    const [debouncedFilters, setDebouncedFilters] = useState(filters);

    const [selectedProducts, setSelectedProducts] = useState(new Set());
    const [viewMode, setViewMode] = useState('grid');
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState([]);
    type CsvFileOption = { file_id: string; file: string };
    const [csvFiles, setCsvFiles] = useState<CsvFileOption[]>([]);
    const [dateOptions, setDateOptions] = useState<string[]>([]);
    const [csvSources, setCsvSources] = useState<CsvSource[]>([]);

    const [csvDoneCount, setCsvDoneCount] = useState(0);
    const [csvTotalCount, setCsvTotalCount] = useState(0);

    const [totalCount, setTotalCount] = useState(0);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProducts = async (
        currentFileId: any = filters.csvFile,
        currentDate: any = filters.dateRange,
    ) => {
        setLoading(true);
        setError(null);

        try {
            // Case 1: "all" or no file id -> fetch everything
            if (!currentFileId || currentFileId === "all") {
                const res = await listingsApi.getAllListings(filters.page);

                if (res.page != filters.page) {
                    console.log("Page mismatch, ignoring response");
                    return;
                }

                setProducts(res.listings || res);
                setTotalCount(res.total_count || 0);
                return;
            }

            // Case 2: specific fileId -> fetch by filename + fileId
            const selectedFile = csvSources.find(f => f.file_id === currentFileId);
            const filename = selectedFile?.file || "";

            if (!filename) {
                setProducts([]);
                setTotalCount(0);
                return;
            }

            const res = await listingsApi.getListingsByFilename(filename, currentFileId, filters.page);
            const countResponse = await listingsApi.getCsvSourceCount(filename);

            if (res.page != filters.page) {
                console.log("Page mismatch, ignoring response");
                return;
            }

            setCsvDoneCount(countResponse.count.doneCount || 0);
            setCsvTotalCount(countResponse.count.totalCount || 0);

            setProducts(res.listings || res);  
            setTotalCount(res.total_count || 0);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch products");
        } finally {
            setLoading(false);
        }
    };
    const uniqueSortedDates = (arr: (string | null | undefined)[]) =>
        Array.from(new Set(arr.filter(Boolean).map(d => new Date(d!).toISOString().split("T")[0])))
            .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    // Fetch CSV sources
    const fetchCsvSources = async () => {
        try {
            const sourcesResp = await listingsApi.getCsvSources();
            const raw = sourcesResp?.sources ?? [];

            const normalized = raw.map((s: any) => {
                const file = s.file ?? s.filename ?? "";
                let dates: string[] = [];
                if (Array.isArray(s.dates)) dates = s.dates;
                else if (Array.isArray(s.created_at)) dates = s.created_at;
                else if (typeof s.created_at === "string") dates = [s.created_at];
                return { file, dates: uniqueSortedDates(dates), file_id: s.file_id };
            }).filter((s: any) => !!s.file);

            setCsvSources(normalized);
            setCsvFiles([{ file_id: 'all', file: 'All Files' }, ...normalized]);

            const allDates = uniqueSortedDates(normalized.flatMap(s => s.dates));
            setDateOptions(["All dates", ...allDates]);
        } catch (err) {
            console.error("Error fetching CSV sources", err);
        }
    };

    useEffect(() => {
        fetchCsvSources();
    }, [])

    useEffect(() => {
        if (!csvSources.length) return;

        if (debouncedFilters.dateRange === "All dates") {
            setCsvFiles([{ file_id: 'all', file: 'All Files' }, ...csvSources]);
        } else {
            const filteredFiles = csvSources.filter((s) =>
                s.dates.includes(debouncedFilters.dateRange)
            );
            setCsvFiles([{ file_id: 'all', file: 'All Files' }, ...filteredFiles]);
        }
    }, [debouncedFilters.dateRange, csvSources]);

    useEffect(() => {
        localStorage.setItem("manage-product-filters", JSON.stringify(debouncedFilters));
    }, [debouncedFilters.csvFile, debouncedFilters.dateRange, debouncedFilters.page]);

    useEffect(() => {
        const params: any = {};
        if (debouncedFilters.csvFile && debouncedFilters.csvFile !== "all") params.file = debouncedFilters.csvFile;
        if (debouncedFilters.dateRange && debouncedFilters.dateRange !== "All dates") params.date = debouncedFilters.dateRange;
        fetchProducts(debouncedFilters.csvFile, debouncedFilters.dateRange);
    }, [debouncedFilters.page, debouncedFilters.csvFile, debouncedFilters.dateRange, csvSources]);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedFilters(filters);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [filters])

    useEffect(() => {
        if (debouncedFilters.page > Math.ceil(totalCount / 20) && totalCount > 0) {
            setFilters(prev => ({ ...prev, page: 1 }));
        }
    }, [debouncedFilters.page, totalCount])

    const handleProductSelect = (productId) => {
        const newSelected = new Set(selectedProducts);
        if (newSelected.has(productId)) {
            newSelected.delete(productId);
        } else {
            newSelected.add(productId);
        }
        setSelectedProducts(newSelected);
    };

    const handleSelectAll = () => {
        if (selectedProducts.size === products.length) {
            setSelectedProducts(new Set());
        } else {
            setSelectedProducts(new Set(products.map(p => p._id)));
        }
    };

    const filteredProducts = products.filter((product) => {
        const title = (product.product_title || product.title || "").toLowerCase();
        if (searchTerm && !title.includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    const handleFileFilterChange = (selectedFileId: string) => {
        setFilters(prev => ({ ...prev, csvFile: selectedFileId }));
        fetchProducts(selectedFileId, filters.dateRange);
    };

    const handleDateChange = (date: string) => {
        setFilters(prev => ({ ...prev, dateRange: date }));
        if (filters.csvFile && filters.csvFile !== "all") {
            fetchProducts(filters.csvFile, date);
        }
    };

    const handleEnhanceSelected = async () => {
        if (selectedProducts.size === 0) return;

        // shows ["id1", "id2", ...]
        const listings = Array.from(selectedProducts)
        console.log(listings)

        try {
            listingsApi.enhanceMultipleListings(listings);


            toast({
                title: "Enhancement Started",
                description: "Enhancement has been triggered for selected products.",
            });


        } catch (error: any) {
            console.error("Failed to enhance listings:", error);

            toast({
                title: "Error",
                description: error.message || "Failed to enhance listings. Please try again.",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="bg-gray-50 h-screen w-full flex flex-col">
            {/* Header */}
            <div className="bg-gray-30 border-b border-gray-200 px-6 py-4 flex-shrink-0">
                <div className="flex flex-col gap-6 md:flex-row md:gap-0 items-center justify-between">
                    <div className='w-full md:w-fit'>
                        <h1 className="text-2xl font-bold text-gray-900">Manage Products</h1>
                        <p className="text-gray-600 mt-1">View and manage all your product listings</p>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-fit">
                        <button className="flex items-center justify-center gap-2 px-4 py-2 border bg-[#ee8243] text-white rounded-lg hover:bg-[#ee8243] w-full md:w-fit" onClick={() => { navigate("/app/enhance") }}>
                            <Upload className="h-4 w-4" />
                            Upload CSV
                        </button>
                    </div>

                </div>
            </div>

            {/* Body */}
            <div className="flex flex-col overflow-y-auto bg-gray-30">
                {/* Sidebar Filters */}
                <div className={`bg-gray-30 border-r p-6 transition-all duration-300 w-full`}>
                    <div className="flex flex-row w-full gap-4">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-2">CSV Files</label>
                            <div className="relative">
                                <select
                                    value={filters.csvFile}
                                    onChange={(e) => handleFileFilterChange(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg appearance-none bg-white"
                                >
                                    {csvFiles.map((file: any, idx) => (
                                        <option key={idx} value={file.file_id}>{file.file}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Date Added</label>
                            <div className="relative">
                                <select
                                    value={filters.dateRange}
                                    onChange={(e) => handleDateChange(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg appearance-none bg-white"
                                >
                                    {dateOptions.map((date, idx) => (
                                        <option key={idx} value={date}>{date}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col">
                    {/* Search and Controls */}
                    <div className="py-2 px-6 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 overflow-x-auto">
                        {/* Search Box */}
                        <div className='flex flex-row w-full md:w-100 gap-2'>
                            <div className="flex flex-row items-center relative w-full md:w-100">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                />
                            </div>
                            <button
                                className="px-6 py-2 text-sm bg-white text-gray-700 rounded-lg hover:bg-gray-200 shadow-sm transition w-20 sm:w-50"
                                onClick={() => {
                                    setFilters({
                                        csvFile: "all",
                                        dateRange: "All dates",
                                        page: 1,
                                        priceRange: { min: '', max: '' },
                                        category: 'All categories',
                                        enhancementStatus: {
                                            enhanced: true,
                                            pending: true,
                                            notEnhanced: true
                                        }
                                    });
                                    setSearchTerm('');
                                    setSelectedProducts(new Set());
                                }}
                            >
                                Reset Filters
                            </button>
                        </div>

                        {/* Filters & View Mode */}
                        <div className="w-full flex flex-col gap-4 md:flex-row md:gap-4 items-center gap-2 px-1 justify-end">
                            <div className="flex items-center justify-between md:justify-end gap-2 w-full md:w-fit">
                                <button
                                    onClick={() => setFilters(prev => ({ ...prev, page: Math.max(prev.page - 1, 1) }))}
                                    disabled={filters.page === 1}
                                    className="px-6 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50 w-full md:w-fit max-w-[200px]"
                                >
                                    Prev
                                </button>
                                <div className="px-3 py-1 flex gap-1">
                                    <div className="font-bold">{(totalCount > 0) ? filters.page : "-"}</div>
                                    <div className="font-bold">/</div>
                                    <div className="font-bold">{(totalCount > 0) ? Math.ceil(totalCount / 20) : "-"}</div>
                                </div>
                                <button
                                    onClick={() => setFilters(prev => ({ ...prev, page: Math.min(prev.page + 1, Math.ceil(totalCount / 20)) }))}
                                    className="px-6 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 w-full md:w-fit max-w-[200px] disabled:opacity-50"
                                    disabled={filters.page >= Math.ceil(totalCount / 20)}
                                >
                                    Next
                                </button>
                            </div>

                            <div className='flex flex-row items-center gap-8 w-full md:w-fit'>
                                <div className="py-2 px-3 w-full border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm transition">
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedProducts.size === products.length}
                                            onChange={handleSelectAll}
                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                        <span className="font-medium">Select All</span>
                                    </div>
                                </div>

                                <div className="border border-gray-300 rounded-lg overflow-hidden shadow-sm flex ml-auto w-32">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`p-2 flex items-center justify-center transition ${viewMode === 'grid' ? 'bg-[#ee8243] text-white' : 'bg-white hover:bg-gray-50'}`}
                                    >
                                        <Grid3X3 className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`p-2 flex items-center justify-center transition ${viewMode === 'list' ? 'bg-[#ee8243] text-white' : 'bg-white hover:bg-gray-50'}`}
                                    >
                                        <List className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {selectedProducts.size > 0 ? (
                        <div className="flex flex-col md:flex-row items-center justify-between mb-6 px-5 md:px-7 py-3 rounded-lg gap-3 md:gap-0">
                            <span className="text-orange-600 font-medium text-sm md:text-base">
                                {selectedProducts.size} products selected
                            </span>

                            {/* Action Buttons */}
                            <div className="flex flex-col md:flex-row flex-wrap gap-2 w-full md:w-fit">
                                <button className="px-4 py-2 bg-[#ee8243] text-white rounded-lg hover:bg-[#ee8243] shadow-sm transition w-full md:w-fit">
                                    Get HSN Codes
                                </button>
                                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 shadow-sm transition w-full md:w-fit">
                                    Get Keywords
                                </button>
                                <button
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-[#ee8243] text-white rounded-lg hover:bg-[#ee8243]"
                                    onClick={handleEnhanceSelected}   // <-- ADD THIS
                                >
                                    <Star className="h-4 w-4" />
                                    Enhance Selected
                                </button>
                            </div>
                        </div>
                    ) : <></>}

                    {loading ? <div className="flex justify-center items-center py-10">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ee8243]"></div>
                        <span className="ml-3 text-gray-600">Loading products...</span>
                    </div> : <></>}

                    {!loading ? <div className="flex-1 overflow-y-auto p-2">
                        {viewMode === 'grid' && (
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {filteredProducts.map((product) => (
                                    <div
                                        key={product._id || product.id}
                                        className="p-4 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ease-out cursor-pointer"
                                    >
                                        <div className="relative">
                                            <div className="absolute top-3 left-3 z-10">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedProducts.has(product._id)}
                                                    onChange={(e) => {
                                                        e.stopPropagation();
                                                        handleProductSelect(product._id)
                                                    }}
                                                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                />
                                            </div>
                                            <div
                                                className="relative h-48 bg-gradient-to-br from-yellow-100 to-yellow-200 flex items-center justify-center group rounded-xl overflow-hidden"
                                                onClick={() => {
                                                    handleProductSelect(product._id)
                                                }}
                                            >
                                                <img
                                                    src={product.images}
                                                />
                                            </div>
                                        </div>

                                        <div
                                            className="mt-4"
                                            onClick={() => { navigate(`/app/product-details/${product._id || product._id}`) }}
                                        >
                                            <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.product_title || product.title}</h3>
                                            <p className="text-sm text-gray-600 mb-1">{product.category}</p>

                                            <p className="text-xs text-gray-500 mb-2 line-clamp-1">From: {product.raw_csv_source}</p>
                                            <p className="text-xs text-gray-500 mb-2 line-clamp-1">SKU: {product.sku}</p>

                                            <div className="flex items-center justify-between">
                                                <span className="text-lg font-bold text-gray-900">{product.price}</span>
                                                <div className="flex items-center gap-1">
                                                    <button className="p-2 bg-[#ee8243] text-white rounded hover:bg-[#ee8243] border border-gray-200">
                                                        <Star className="h-5 w-5 " />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {viewMode === 'list' ? (
                            <div className="px-5 bg-white rounded-lg shadow-sm border border-gray-200">
                                <div className="divide-y divide-gray-200">
                                    {filteredProducts.map((product) => (
                                        <div key={product._id || product.id} className="flex items-center gap-4">
                                            <input
                                                type="checkbox"
                                                checked={selectedProducts.has(product._id)}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    handleProductSelect(product._id)
                                                }}
                                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                            <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg flex items-center justify-center">
                                                <span className="text-2xl">
                                                    {product.id === 1 ? '🎧' : product.id === 2 ? '🖱️' : '☕'}
                                                </span>
                                            </div>
                                            <div className="flex-1 w-[30vw] py-4">
                                                <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.product_title || product.title}</h3>
                                                <p className="text-sm text-gray-600 mb-1">{product.category}</p>
                                                <p className="text-xs text-gray-500 mb-2 line-clamp-1">From: {product.raw_csv_source}</p>
                                                <p className="text-xs text-gray-500 mb-2 line-clamp-1">SKU: {product.sku}</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-lg font-bold text-gray-900">{product.price}</span>
                                                <div className="flex flex-col flex-col-reverse md:flex-row items-center gap-1">
                                                    <button className="p-2 hover:bg-gray-100 rounded border border-gray-200 cursor-pointer" onClick={() => { navigate(`/app/product-details/${product._id || product._id}`) }}>
                                                        <Eye className="h-5 w-5 text-gray-400" />
                                                    </button>
                                                    <button className="p-2 bg-[#ee8243] text-white rounded hover:bg-yellow-500 border border-gray-200">
                                                        <Star className="h-5 w-5 " />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : <></>}
                    </div>
                        : <></>}

                </div>
            </div>
        </div >
    );
};