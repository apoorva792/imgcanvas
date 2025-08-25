import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Filter,
    Eye,
    Zap,
    Grid3X3,
    List,
    Search,
    ChevronDown,
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface ProductGridProps {
    listingsForFile: any[];
    setIsListingDetailLoading: (val: boolean) => void;
    setSelectedListing: (listing: any) => void;
    setCurrentListingIndex: (val: number) => void;
    getFilteredListings: () => any[];
    listingsApi: any;
    toast: (args: {
        title?: string;
        description?: string;
        variant?: "default" | "destructive";
    }) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({
    listingsForFile,
    setIsListingDetailLoading,
    setSelectedListing,
    setCurrentListingIndex,
    getFilteredListings,
    listingsApi,
    toast,
}) => {
    const [showFilters, setShowFilters] = useState(false);
    const [isGridView, setIsGridView] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Search filter
    const filteredListings = useMemo(() => {
        return listingsForFile.filter((listing) =>
            listing.product_title
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase().trim())
        );
    }, [listingsForFile, searchTerm]);

    return (
        <div className="p-6">
            {/* Top Bar */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b gap-3">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-semibold">Products</h2>
                    <span className="text-gray-500">
                        ({filteredListings.length} items)
                    </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                            type="text"
                            placeholder="Search products..."
                            className="pl-8 w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowFilters((prev) => !prev)}
                    >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                        <ChevronDown
                            className={`ml-1 h-4 w-4 transition-transform ${showFilters ? "rotate-180" : ""
                                }`}
                        />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsGridView((prev) => !prev)}
                    >
                        {isGridView ? (
                            <>
                                <List className="h-4 w-4 mr-2" /> List View
                            </>
                        ) : (
                            <>
                                <Grid3X3 className="h-4 w-4 mr-2" /> Grid View
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Collapsible Filters */}
            {showFilters && (
                <div className="mb-6 p-4 border rounded-lg bg-gray-50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">CSV Files</label>
                        <select className="w-full border rounded p-2 text-sm">
                            <option>All files</option>
                            <option>electronics.csv</option>
                            <option>home-kitchen.csv</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Price Range</label>
                        <div className="flex gap-2">
                            <Input placeholder="Min" type="number" />
                            <Input placeholder="Max" type="number" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Category</label>
                        <select className="w-full border rounded p-2 text-sm">
                            <option>All categories</option>
                            <option>Electronics</option>
                            <option>Home & Kitchen</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Date Added</label>
                        <Input type="date" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Enhancement Status
                        </label>
                        <div className="flex flex-col gap-1 text-sm">
                            <label>
                                <input type="checkbox" className="mr-1" /> Enhanced
                            </label>
                            <label>
                                <input type="checkbox" className="mr-1" /> Pending
                            </label>
                            <label>
                                <input type="checkbox" className="mr-1" /> Not Enhanced
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {/* Products */}
            <div
                className={
                    isGridView
                        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                        : "flex flex-col gap-4"
                }
            >
                {filteredListings.map((listing, idx) => (
                    <Card
                        key={listing._id || idx}
                        className="group cursor-pointer border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-200 bg-white rounded-lg overflow-hidden"
                        onClick={async () => {
                            setIsListingDetailLoading(true);
                            try {
                                const data = await listingsApi.getListingById(listing._id);
                                const enriched = Array.isArray(data) ? data[0] : data;
                                setSelectedListing(enriched);

                                const filtered = getFilteredListings();
                                const filteredIndex = filtered.findIndex(
                                    (l) => l._id === listing._id
                                );
                                setCurrentListingIndex(
                                    filteredIndex >= 0 ? filteredIndex : idx
                                );
                            } catch (error: any) {
                                toast({
                                    title: "Error",
                                    description:
                                        error.message || "Failed to fetch listing details",
                                    variant: "destructive",
                                });
                            } finally {
                                setIsListingDetailLoading(false);
                            }
                        }}
                    >
                        {/* Product Image */}
                        <div className="relative bg-gray-50 h-48 flex items-center justify-center border-b">
                            <div className="text-6xl text-gray-300">📦</div>
                            <div className="absolute top-3 left-3">
                                <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${listing.status === "enhanced"
                                        ? "bg-green-100 text-green-800"
                                        : listing.status === "pending"
                                            ? "bg-yellow-100 text-yellow-800"
                                            : "bg-red-100 text-red-800"
                                        }`}
                                >
                                    {listing.status || "not enhanced"}
                                </span>
                            </div>
                            <div className="absolute top-3 right-3">
                                <span className="bg-white text-gray-900 px-2 py-1 rounded text-sm font-semibold shadow-sm">
                                    ${listing.price || "0.00"}
                                </span>
                            </div>
                        </div>

                        <CardContent className="p-4">
                            <h3 className="font-semibold text-base text-gray-900 line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                                {listing.product_title}
                            </h3>
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                <span>Score: {listing.score || "N/A"}</span>
                                <span>{listing.sales || "0"} sold/week</span>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                                {typeof listing.product_description === "string"
                                    ? listing.product_description.replace(/<[^>]+>/g, "")
                                    : ""}
                            </p>
                            <div className="space-y-1 mb-4">
                                {(listing.bullet_points || []).slice(0, 2).map((bp, i) => (
                                    <div
                                        key={i}
                                        className="flex items-start gap-2 text-xs text-gray-600"
                                    >
                                        <div className="w-1 h-1 bg-gray-400 rounded-full mt-1.5 flex-shrink-0"></div>
                                        <span className="line-clamp-1">{bp}</span>
                                    </div>
                                ))}
                                {listing.bullet_points?.length > 2 && (
                                    <div className="text-xs text-blue-600 font-medium">
                                        +{listing.bullet_points.length - 2} more features
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <Button size="sm" className="flex-1 text-xs">
                                    <Eye className="h-3 w-3 mr-1" />
                                    View Details
                                </Button>
                                <Button size="sm" variant="outline" className="px-2 bg-[#ee8245]" >
                                    <Zap className="h-3 w-3" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Empty State */}
            {filteredListings.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Grid3X3 className="h-12 w-12 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No products found
                    </h3>
                    <p className="text-gray-500">
                        Try adjusting your search or filter criteria
                    </p>
                </div>
            )}
        </div>
    );
};

export default ProductGrid;
