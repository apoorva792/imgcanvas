import React, { useState, useEffect } from 'react';
import axios from "axios";
import { Search, Filter, Grid3X3, List, Upload, Eye, Edit, ChevronDown, ConeIcon, Star, ChevronLeft } from 'lucide-react';
import { listingsApi } from '@/lib/api';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { AnyARecord } from 'dns';

type CsvSource = { file: string; dates: string[]; file_id: string };

export const ProductManagementUI = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialFileId = searchParams.get("file") || "all";
    const initialDate = searchParams.get("date") || "All dates";

    const [filtersOpen, setFiltersOpen] = useState(true);

    const [fileId, setFileId] = useState(initialFileId);
    const [filters, setFilters] = useState({
        csvFile: 'All files',
        dateRange: initialDate,
        priceRange: { min: '', max: '' },
        category: 'All categories',
        enhancementStatus: {
            enhanced: true,
            pending: true,
            notEnhanced: true
        }
    });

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

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);


    // useEffect(() => {
    //     localStorage.setItem("allListings", JSON.stringify(products));  
    // }, [products])

    const fetchProducts = async (
        currentFileId: any = fileId,
        currentDate: any = filters.dateRange
    ) => {
        setLoading(true);
        setError(null);

        try {
            // Case 1: "all" or no file id -> fetch everything
            if (!currentFileId || currentFileId === "all") {
                const res = await listingsApi.getAllListings(page);
                setProducts(res.listings || res);
                return;
            }

            // Case 2: specific fileId -> fetch by filename + fileId
            const selectedFile = csvSources.find(f => f.file_id === currentFileId);
            const filename = selectedFile?.file || "";

            if (!filename) {
                setProducts([]);
                return;
            }

            const res = await listingsApi.getListingsByFilename(filename, currentFileId, page);
            const countResponse = await listingsApi.getCsvSourceCount(filename);

            setCsvDoneCount(countResponse.count.doneCount || 0);
            setCsvTotalCount(countResponse.count.totalCount || 0);

            setProducts(res.listings || res);  // adjust if API returns differently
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
        if (!csvSources.length) return;

        if (filters.dateRange === "All dates") {
            setCsvFiles([{ file_id: 'all', file: 'All Files' }, ...csvSources]);
        } else {
            const filteredFiles = csvSources.filter((s) =>
                s.dates.includes(filters.dateRange)
            );
            setCsvFiles([{ file_id: 'all', file: 'All Files' }, ...filteredFiles]);
        }
    }, [filters.dateRange, csvSources]);

    useEffect(() => {
        fetchProducts(fileId, filters.dateRange);
        fetchCsvSources();
    }, [page]);

    useEffect(() => {
        const params: any = {};
        if (fileId && fileId !== "all") params.file = fileId;
        if (filters.dateRange && filters.dateRange !== "All dates") params.date = filters.dateRange;
        setSearchParams(params);
        fetchProducts(fileId, filters.dateRange);
    }, [fileId, filters.dateRange]);

    useEffect(() => {
        const urlFile = searchParams.get("file") || "all";
        const urlDate = searchParams.get("date") || "All dates";

        // Only update if different (to avoid loops)
        if (urlFile !== fileId) {
            setFileId(urlFile);
        }
        if (urlDate !== filters.dateRange) {
            setFilters(prev => ({ ...prev, dateRange: urlDate }));
        }
    }, [searchParams]);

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

    const renderPagination = () => { }
    // => {
    //     const pages = [];
    //     const totalPageCount = totalPages;
    //     const current = page;

    //     if (totalPageCount <= 5) {
    //         for (let i = 1; i <= totalPageCount; i++) {
    //             pages.push(i);
    //         }
    //     } else {

    //         pages.push(1);

    //         if (current > 3) pages.push('start-ellipsis');

    //         const startPage = Math.max(2, current - 1);
    //         const endPage = Math.min(totalPageCount - 1, current + 1);

    //         for (let i = startPage; i <= endPage; i++) {
    //             pages.push(i);
    //         }

    //         if (current < totalPageCount - 2) pages.push('end-ellipsis');

    //         pages.push(totalPageCount);
    //     }

    //     return (
    //         <div className="flex justify-center mt-4 gap-2">
    //             <button
    //                 onClick={() => setPage(prev => Math.max(prev - 1, 1))}
    //                 disabled={page === 1}
    //                 className="px-3 py-1 rounded bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
    //             >
    //                 Prev
    //             </button>

    //             {pages.map((p, idx) => {
    //                 if (p === 'start-ellipsis' || p === 'end-ellipsis') {
    //                     return (
    //                         <span key={idx} className="px-3 py-1">
    //                             ...
    //                         </span>
    //                     );
    //                 }

    //                 return (
    //                     <button
    //                         key={p}
    //                         onClick={() => setPage(p)}
    //                         className={`px-3 py-1 rounded ${page === p ? 'bg-[#ee8243] text-white' : 'bg-white border border-gray-300 hover:bg-gray-100'}`}
    //                     >
    //                         {p}
    //                     </button>
    //                 );
    //             })}

    //             <button
    //                 onClick={() => setPage(prev => Math.min(prev + 1, totalPageCount))}
    //                 disabled={page === totalPageCount}
    //                 className="px-3 py-1 rounded bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
    //             >
    //                 Next
    //             </button>
    //         </div>
    //     );
    // };

    const handleFileFilterChange = (selectedFileId: string) => {
        setFileId(selectedFileId);
        fetchProducts(selectedFileId, filters.dateRange);
    };

    const handleDateChange = (date: string) => {
        setFilters(prev => ({ ...prev, dateRange: date }));
        if (fileId && fileId !== "all") {
            fetchProducts(fileId, date);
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


    if (error) return <div className="p-6 text-red-500">{error}</div>;

    return (
        <div className="bg-gray-50 h-screen w-full flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Manage Products</h1>
                        <p className="text-gray-600 mt-1">View and manage all your product listings</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 border bg-[#ee8243] text-white rounded-lg hover:bg-[#ee8243]" onClick={() => { navigate("/app/enhance") }}>
                            <Upload className="h-4 w-4" />
                            Upload CSV
                        </button>
                    </div>

                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar Filters */}
                <div className={`w-fit bg-white border-r p-6 transition-all duration-300 ${filtersOpen ? "max-w-xs" : "w-fit"}`}>
                    <div className="flex items-center justify-between mb-4 w-full ">
                        <h2 className={`text-lg font-semibold transition-all duration-300 ${filtersOpen ? "opacity-100" : "opacity-0 w-0"}`}>Filters</h2>
                        <button
                            className="p-1 rounded hover:bg-gray-100"
                            onClick={() => setFiltersOpen((open) => !open)}
                            aria-label={filtersOpen ? "Collapse filters" : "Expand filters"}
                        >
                            <ChevronLeft
                                className={`h-5 w-10 text-gray-500 transition-transform duration-300 ${filtersOpen ? "rotate-0" : "rotate-180"}`}
                            />
                        </button>
                    </div>
                    {filtersOpen && (
                        <div className="w-60 bg-white">
                            <div className="mb-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">CSV Files</label>
                                <div className="relative">
                                    <select
                                        value={fileId}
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
                            {/* Date Filter */}
                            <div className="mb-2">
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
                    )}
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col">
                    {/* Search and Controls */}
                    <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4 md:gap-0">
                        {/* Search Box */}
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Filters & View Mode */}
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2">
                                {csvDoneCount} / {csvTotalCount}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                    disabled={page === 1}
                                    className="px-3 py-1 rounded bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Prev
                                </button>
                                <span className="px-3 py-1">{page}</span>
                                <button
                                    onClick={() => setPage(prev => prev + 1)}
                                    className="px-3 py-1 rounded bg-white border border-gray-300 hover:bg-gray-100"
                                >
                                    Next
                                </button>
                            </div>
                                    
                            {viewMode === 'grid' && <div className="py-2 px-3 border  border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm transition">
                                <div className="flex items-center gap-4">
                                    <input
                                        type="checkbox"
                                        checked={selectedProducts.size === products.length}
                                        onChange={handleSelectAll}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <span className="font-medium">Select All</span>
                                </div>
                            </div>}
                            {/* <button className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm transition">
                                <Filter className="h-4 w-4 text-gray-600" />
                                <span className="text-sm font-medium text-gray-700">Filters</span>
                            </button> */}

                            <div className="flex border border-gray-300 rounded-lg overflow-hidden shadow-sm">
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

                    {/* Selection Info and Actions */}
                    {selectedProducts.size > 0 && (
                        <div className="flex flex-col md:flex-row items-center justify-between mb-6 p-4 border border-gray-300 rounded-lg shadow-sm gap-3 md:gap-0 bg-white">
                            {/* Selected Products Count */}
                            <span className="text-blue-600 font-medium text-sm md:text-base">
                                {selectedProducts.size} products selected
                            </span>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2">
                                <button className="px-4 py-2 bg-[#ee8243] text-white rounded-lg hover:bg-[#ee8243] shadow-sm transition">
                                    Get HSN Codes
                                </button>
                                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 shadow-sm transition">
                                    Get Keywords
                                </button>
                                <button
                                    className="flex items-center gap-2 px-4 py-2 bg-[#ee8243] text-white rounded-lg hover:bg-[#ee8243]"
                                    onClick={handleEnhanceSelected}   // <-- ADD THIS
                                >
                                    <Star className="h-4 w-4" />
                                    Enhance Selected
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center py-10">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ee8243]"></div>
                            <span className="ml-3 text-gray-600">Loading products...</span>
                        </div>
                    )}

                    {/* Product Grid/List - Scrollable */}
                    {!loading && (
                        <div className="flex-1 overflow-y-auto p-2">
                            {viewMode === 'grid' && (
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {filteredProducts.map((product) => (
                                        <div key={product._id || product.id} className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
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
                                                <div className="relative h-48 bg-gradient-to-br from-yellow-100 to-yellow-200 flex items-center justify-center group rounded-xl overflow-hidden">
                                                    {/* <div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center">
                                                        <div className="text-4xl">
                                                            {product.id === 1 ? '🎧' : product.id === 2 ? '🖱️' : '☕'}
                                                        </div>
                                                    </div> */}

                                                    {/* Button - hidden until hover */}
                                                    {/* <button
                                                        className="absolute bottom-20 px-4 py-2 bg-gray-500 text-white text-sm font-medium rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                                    >
                                                        + Add Image
                                                    </button> */}

                                                    <img 
                                                        src={product.images}
                                                    />
                                                </div>
                                            </div>

                                            <div className="">
                                                <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.product_title || product.title}</h3>
                                                <p className="text-sm text-gray-600 mb-1">{product.category}</p>

                                                <p className="text-xs text-gray-500 mb-2 line-clamp-1">From: {product.raw_csv_source}</p>
                                                <p className="text-xs text-gray-500 mb-2 line-clamp-1">SKU: {product.sku}</p>

                                                {/* <p className="text-xs text-gray-500 mb-3">Score: <span className="font-medium">{product.score}</span> &nbsp;&nbsp; {product.soldPerWeek}</p> */}

                                                <div className="flex items-center justify-between">
                                                    <span className="text-lg font-bold text-gray-900">{product.price}</span>
                                                    <div className="flex items-center gap-1">
                                                        <button className="p-2 hover:bg-gray-100 rounded border border-gray-200 cursor-pointer" onClick={() => { navigate(`/app/product-details/${product._id || product._id}`) }}>
                                                            <Eye className="h-5 w-5 text-gray-400" />
                                                        </button>
                                                        {/* <button className="p-2 hover:bg-gray-100 rounded border border-gray-200">
                                                            <Edit className="h-5 w-5 text-gray-400" />
                                                        </button> */}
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

                            {viewMode === 'list' && (
                                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                                    <div className="p-4 border-b border-gray-200">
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
                                    <div className="divide-y divide-gray-200">
                                        {filteredProducts.map((product) => (
                                            <div key={product._id || product.id} className="flex items-center gap-4 hover:bg-gray-50">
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
                                                <div className="flex-1 w-[30vw]">
                                                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.product_title || product.title}</h3>
                                                    <p className="text-sm text-gray-600 mb-1">{product.category}</p>
                                                    <p className="text-xs text-gray-500 mb-2 line-clamp-1">From: {product.raw_csv_source}</p>
                                                    <p className="text-xs text-gray-500 mb-2 line-clamp-1">SKU: {product.sku}</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-lg font-bold text-gray-900">{product.price}</span>
                                                    <div className="flex items-center gap-1">
                                                        <button className="p-2 hover:bg-gray-100 rounded border border-gray-200 cursor-pointer" onClick={() => { navigate(`/app/product-details/${product._id || product._id}`) }}>
                                                            <Eye className="h-5 w-5 text-gray-400" />
                                                        </button>
                                                        {/* <button className="p-2 hover:bg-gray-100 rounded border border-gray-200">
                                                            <Edit className="h-5 w-5 text-gray-400" />
                                                        </button> */}
                                                        <button className="p-2 bg-[#ee8243] text-white rounded hover:bg-yellow-500 border border-gray-200">
                                                            <Star className="h-5 w-5 " />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {!loading && renderPagination()}
                </div>
            </div>
        </div >
    );
};