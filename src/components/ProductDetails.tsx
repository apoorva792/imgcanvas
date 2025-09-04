import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    ChevronLeft,
    Edit,
    Save,
    Trash2,
    Plus,
    Calculator,
    Star,
    Eye,
    DollarSign,
    Package,
    TrendingUp,
    ChevronRight,
} from "lucide-react";
import { listingsApi } from "@/lib/api"; // adjust path as per your structure
import { toast } from "@/components/ui/use-toast"; // adjust if toast hook is in another path
import { useNavigate, useParams } from "react-router-dom";
import ValidationScorecard from "./ValidationScorecard";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";


const ProductDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [selectedListing, setSelectedListing] = useState<any>(null);
    const [editListing, setEditListing] = useState<any>(null);
    const [editMode, setEditMode] = useState(false);
    const [isSavingListing, setIsSavingListing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const listingId = id
    const [mainImage, setMainImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>("");

    const [enrichLoading, setEnrichLoading] = useState(false);
    const [enrichError, setEnrichError] = useState<string | null>(null);
    const [enrichReady, setEnrichReady] = useState(false);
    const [enrichedData, setEnrichedData] = useState<any>(null);
    const [enrichedId, setEnrichedId] = useState<string | null>(null);
    const [productImageGenerating, setProductImageGenerating] = useState<boolean>(false);

    function stripHtml(html: string) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }

    // ✅ Fetch listing by ID
    useEffect(() => {
        const fetchListing = async () => {
            try {
                setIsLoading(true);
                const data = await listingsApi.getListingById(listingId);
                setSelectedListing(data);
                console.log(data)
            } catch (error: any) {
                toast({
                    title: "Error",
                    description: error.message || "Failed to fetch listing",
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        };
        if (listingId) fetchListing();
    }, [listingId]);

    // ✅ Save Listing
    const handleSaveListing = async () => {
        if (!editListing || !editListing._id) return;
        setIsSavingListing(true);
        try {
            const updateData = {
                ...editListing,
                product_title: editListing.product_title
                    ? stripHtml(editListing.product_title)
                    : "",
                bullet_points: Array.isArray(editListing.bullet_points)
                    ? editListing?.bullet_points.map((bp: string) => stripHtml(bp))
                    : [],
            };

            await listingsApi.updateListing(editListing._id, updateData);

            toast({
                title: "Saved",
                description: "Listing updated successfully.",
            });

            setSelectedListing({ ...editListing, ...updateData });
            setEditListing({ ...editListing, ...updateData });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to save listing",
                variant: "destructive",
            });
        } finally {
            setIsSavingListing(false);
        }
    };

    const handleEditField = (field: string, value: any) => {
        setEditListing((prev: any) => ({ ...prev, [field]: value }));
    };

    useEffect(() => {
        if (selectedListing) {
            if (selectedListing.image) {
                setMainImage(selectedListing.image);
            } else if (Array.isArray(selectedListing.images) && selectedListing.images.length > 0) {
                setMainImage(selectedListing.images[0]);
            } else {
                setMainImage(null);
            }
        }
    }, [selectedListing]);

    const handleEnrich = async () => {
        if (!selectedListing) return;

        setEnrichLoading(true);
        setEnrichError(null);
        setEnrichReady(false);
        setEnrichedData(null);
        setEnrichedId(null);

        const bulletPoints = selectedListing.bullet_points || selectedListing.bullets || selectedListing.bulletPoints || [];

        const bulletPointsText = (bulletPoints || []).join('\n');
        const specsText = selectedListing.specs
            ? Object.entries(selectedListing?.specs)
                .map(([key, value]) => `${key}: ${value}`)
                .join('\n')
            : '';
        const fullDescription = [bulletPointsText, specsText, selectedListing.product_description || ""]
            .filter(Boolean)
            .join('\n');

        const payload = {
            title: selectedListing.product_title,
            bullet_points: bulletPoints,
            description: fullDescription,
            specs: selectedListing.specs,
            image_url: selectedListing.image || selectedListing.images?.[0],
        };
        try {
            console.log("Enrichment Payload:", payload);
            const result = await listingsApi.addSingleListing(payload);
            setEnrichedId(result.id);
            toast({
                title: "Listing enriched successfully",
                description: "Fetching enhanced listing...",
            });

            if (result.id) {
                const enriched = await listingsApi.getListingById(result.id);
                setEnrichedData(enriched);
                setEnrichReady(true);
                setSelectedListing(enriched);
            }
        } catch (err: any) {
            setEnrichError(err.message || "Failed to enrich listing");
            toast({
                title: "Enhancement failed",
                description: err.message || "Failed to enrich listing",
                variant: "destructive",
            });
        } finally {
            setEnrichLoading(false);
        }
    };

    const handleProductImageGen = async (index) => {
        try {
            setProductImageGenerating(true);
            toast({
                title: "Generating",
                description: "New product image is being generated...",
            });

            const result = await listingsApi.generateProductImage(selectedListing._id, selectedListing.images[index], prompt);
            if (result && result.image_url) {
                const updatedListing = { ...selectedListing };
                if (Array.isArray(updatedListing.images)) {
                    updatedListing.images = [result.image_url, ...updatedListing.images];
                } else {
                    updatedListing.images = [result.image_url];
                }
                setSelectedListing(updatedListing);
                toast({
                    title: "Image Generated",
                    description: "New product image generated successfully.",
                });
            } else {
                throw new Error("Image generation failed");
            }
        } catch (err: any) {
            console.error("Error generating product image:", err);
            toast({
                title: "Image generation failed",
                description: err.message || "Failed to generate product image",
                variant: "destructive",
            });
        } finally {
            setProductImageGenerating(false);
        }
    }

    const handleProductImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const result = await listingsApi.uploadProductImage(selectedListing._id, file);
                if (result.image_url) {
                    setSelectedListing((prev) => ({
                        ...prev,
                        images: [...(prev.images || []), result.image_url],
                    }));
                    toast({
                        title: "Image Uploaded",
                        description: "Product image uploaded successfully.",
                    });
                }
            } catch (err: any) {
                toast({
                    title: "Upload failed",
                    description: err.message || "Failed to upload product image",
                    variant: "destructive",
                });
            }
        }
    }

    const handleProductImageDelete = async (imageIndex: number) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            await listingsApi.deleteListingProductImage(selectedListing._id, imageIndex);
            toast({
                title: "Deleted",
                description: "Product image deleted successfully.",
            });
            setSelectedListing((prev) => ({
                ...prev,
                images: prev.images.filter((_, index) => index !== imageIndex),
            }));
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to delete product image",
                variant: "destructive",
            });
        }
    }

    const handleProductImageLinkUpload = async (e) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const input = form.elements.namedItem("imageUrl") as HTMLInputElement;
        const url = input.value.trim();
        if (!url) return;
        try {
            const result = await listingsApi.uploadProductImageLink(selectedListing._id, url);
            if (result.image_url) {
                setSelectedListing((prev) => ({
                    ...prev,
                    images: [...(prev.images || []), result.image_url],
                }));
                toast({
                    title: "Image Added",
                    description: "Product image added successfully.",
                });
                form.reset();
            }
        } catch (err: any) {
            toast({
                title: "Add failed",
                description: err.message || "Failed to add image link",
                variant: "destructive",
            });
        }
    }

    if (isLoading) {
        return (
            <div className="p-6 text-gray-500">
                Loading product details...
            </div>
        );
    }

    if (!selectedListing) {
        return (
            <div className="p-6 text-gray-500">
                No product found.
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex items-center justify-between p-4">
                {/* <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Back to Products
                </Button> */}
                {/* {
                    localStorage.getItem("allListings") ? <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            const listings = localStorage.getItem("allListings");
                            const listingsArr = listings ? JSON.parse(listings) : [];
                            const currentIndex = listingsArr.findIndex((doc: any) => doc._id === id);
                            if (currentIndex > 0 && listingsArr[currentIndex - 1]) {
                                navigate(`/app/product-details/${listingsArr[currentIndex - 1]._id}`);
                            }
                        }}
                        className="flex items-center gap-2"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Previous product
                    </Button> : <></>
                } */}

                {/* {
                    localStorage.getItem("allListings") ? <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            const listings = localStorage.getItem("allListings");
                            const listingsArr = listings ? JSON.parse(listings) : [];
                            const currentIndex = listingsArr.findIndex((doc: any) => doc._id === id);
                            navigate(`/app/product-details/${listingsArr[currentIndex + 1]?._id}`);
                        }}
                        className="flex items-center gap-2"
                    >
                        <ChevronRight className="h-4 w-4" />
                        Next Product
                    </Button> : <></>
                } */}
            </div>

            <div className="flex justify-end items-center px-6">
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleEnrich}
                        disabled={enrichLoading}
                        className="flex items-center gap-2 px-4 py-2 bg-[#ee8243] text-white rounded-lg hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Star className="h-4 w-4" />
                        {enrichLoading ? "Enhancing..." : "Enhance"}
                    </button>
                    {!editMode ? (
                        <Button
                            onClick={() => {
                                setEditMode(true);
                                setEditListing({ ...selectedListing });
                            }}
                            className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 border border-gray-100"
                        >
                            <Edit className="h-4 w-4" />
                            Edit Product
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setEditMode(false);
                                    setEditListing(null);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSaveListing}
                                disabled={isSavingListing}
                                className="flex items-center gap-2"
                            >
                                <Save className="h-4 w-4" />
                                {isSavingListing ? "Saving..." : "Save Changes"}
                            </Button>
                        </>
                    )}
                </div>
            </div>
            {/* Main Content */}
            <div className="p-6 mx-auto">
                {/* Top Row - Image and Analytics/Pricing */}
                <div className="flex flex-col gap-6 mb-6">
                    {/* Product Image */}
                    <div className="flex flex-col 2xl:flex-row gap-4">
                        <div className="flex flex-col lg:flex-row">
                            <div className=" flex gap-4 border rounded-lg p-5 h-fit">
                                {/* Main Image */}
                                <div className="w-full flex flex-col gap-5 items-center">
                                    <div className="z-20 flex flex-col items-center pt-2 gap-3">
                                        {/* Upload Image Button */}
                                        <label className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-orange-700">
                                            <Plus className="h-4 w-4" />
                                            Upload Image
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={handleProductImageUpload}
                                            />
                                        </label>
                                        {/* Add Image by Link */}
                                        <form
                                            className="flex gap-2"
                                            onSubmit={handleProductImageLinkUpload}
                                        >
                                            <input
                                                type="url"
                                                name="imageUrl"
                                                placeholder="Paste image link..."
                                                className="border rounded-lg px-3 py-2 text-sm w-64"
                                                required
                                            />
                                            <Button type="submit" className="bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 rounded-lg">
                                                Add Link
                                            </Button>
                                        </form>
                                    </div>

                                    <div className="relative w-96 h-80">
                                        {/* Swiper Navigation Buttons (outside image) */}
                                        <button
                                            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 bg-white border rounded-full shadow p-2 hover:bg-gray-100"
                                            type="button"
                                            id="custom-swiper-prev"
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </button>
                                        <button
                                            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 bg-white border rounded-full shadow p-2 hover:bg-gray-100"
                                            type="button"
                                            id="custom-swiper-next"
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                        <Swiper
                                            modules={[Navigation]}
                                            navigation={{
                                                prevEl: "#custom-swiper-prev",
                                                nextEl: "#custom-swiper-next",
                                            }}
                                            spaceBetween={20}
                                            slidesPerView={1}
                                            className="w-96 h-80 rounded-lg border shadow-sm"
                                        >
                                            {selectedListing.images ? selectedListing.images.map((image_url, idx) => (
                                                <SwiperSlide key={idx} className="flex-col h-fit">
                                                    <div className="h-65 w-full flex items-center justify-center border-2 border-dashed rounded-lg bg-gray-50 text-gray-400">
                                                        <img src={image_url} alt={`Image ${idx + 1}`} className="object-contain" />
                                                    </div>
                                                    <div className="h-15 w-96 rounded-lg border shadow-sm flex items-center justify-center border-2 border-dashed rounded-lg bg-gray-50 text-gray-400 gap-2">
                                                        <textarea
                                                            className="w-90 h-15 p-3  rounded-lg outline-none text-sm resize-none"
                                                            placeholder="Add a note or comment about this product..."
                                                            onChange={(e) => setPrompt(e.target.value)}
                                                        />
                                                        <Button disabled={productImageGenerating} onClick={() => handleProductImageGen(idx)} className="bg-orange-600 text-white hover:bg-orange-700 px-6 py-2 rounded-lg">
                                                            <ChevronRight className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() => {
                                                                handleProductImageDelete(idx);
                                                            }}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </SwiperSlide>
                                            )) : <p>No images available</p>}
                                        </Swiper>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 border rounded-2xl shadow-sm">
                                <h2 className="text-xl font-semibold mb-6">Product Details</h2>

                                <div className="space-y-6">
                                    {/* Title */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">
                                            Title
                                        </label>
                                        {editMode ? (
                                            <ReactQuill
                                                value={editListing?.product_title || ""}
                                                onChange={(value) => handleEditField("product_title", value)}
                                                className="bg-white rounded-lg"
                                                modules={{
                                                    toolbar: [
                                                        ["bold", "italic", "underline"], // basic text formatting
                                                        [{ header: [1, 2, false] }],
                                                        ["clean"], // remove formatting
                                                    ],
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="text-lg font-semibold text-gray-900"
                                                dangerouslySetInnerHTML={{
                                                    __html: selectedListing?.product_title || "",
                                                }}
                                            />
                                        )}
                                    </div>

                                    {/* Price */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">
                                            Price
                                        </label>
                                        <div className="text-2xl font-bold text-green-600">
                                            ${selectedListing?.price || "89.99"}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">
                                            Description
                                        </label>

                                        {editMode ? (
                                            <ReactQuill
                                                value={editListing?.product_description || ""}
                                                onChange={(value) => handleEditField("product_description", value)}
                                                className="bg-white border rounded-lg min-h-[120px]"
                                                theme="snow"
                                            />
                                        ) : (
                                            <div
                                                className="text-gray-700 leading-relaxed"
                                                dangerouslySetInnerHTML={{
                                                    __html:
                                                        selectedListing?.product_description ||
                                                        "Premium wireless headphones with advanced noise cancellation technology. Perfect for music lovers and professionals who demand exceptional sound quality and comfort during extended use.",
                                                }}
                                            />
                                        )}
                                    </div>

                                    {/* Bullet Points */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">
                                            Key Features
                                        </label>

                                        {editMode ? (
                                            <div className="space-y-3">
                                                {(editListing?.bullet_points || []).map((bp: string, idx: number) => (
                                                    <div key={idx} className="flex items-center gap-2 border rounded-lg p-2">
                                                        <div className="flex-1">
                                                            <ReactQuill
                                                                value={bp}
                                                                onChange={(value) => {
                                                                    const newBullets = [...editListing.bullet_points];
                                                                    newBullets[idx] = value;
                                                                    handleEditField("bullet_points", newBullets);
                                                                }}
                                                                className="bg-white"
                                                                theme="snow"
                                                            />
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() => {
                                                                const newBullets = editListing.bullet_points.filter((_: any, i: number) => i !== idx);
                                                                handleEditField("bullet_points", newBullets);
                                                            }}
                                                            className="text-red-600"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleEditField("bullet_points", [...(editListing?.bullet_points || []), ""])
                                                    }
                                                    className="flex items-center gap-2"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    Add Feature
                                                </Button>
                                            </div>
                                        ) : (
                                            <ul className="space-y-2 list-disc pl-6">
                                                {(selectedListing?.bullet_points || [
                                                    "Advanced Noise Cancellation Technology",
                                                    "30+ Hour Battery Life",
                                                    "Premium Comfort Design",
                                                    "High-Quality Audio Drivers",
                                                    "Quick Charge Feature",
                                                ]).map((bp: string, idx: number) => (
                                                    <li
                                                        key={idx}
                                                        className="text-gray-700"
                                                        dangerouslySetInnerHTML={{ __html: bp }}
                                                    />
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {/* Backend Search Terms */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">
                                            Backend Search Terms
                                        </label>
                                        {editMode ? (
                                            <textarea
                                                className="w-full h-30 border rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 resize-vertical"
                                                value={editListing?.backend_search_terms || ""}
                                                maxLength={1000}
                                                onChange={(e) =>
                                                    handleEditField("backend_search_terms", e.target.value)
                                                }
                                            />
                                        ) : (
                                            <p className="text-gray-700 leading-relaxed">
                                                {selectedListing?.backend_search_terms || "wireless headphones, bluetooth headphones, noise cancelling, audio, music, premium headphones"}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <ValidationScorecard
                            title={selectedListing?.product_title || ""}
                            bulletPoints={selectedListing?.bullet_points || []}
                            description={selectedListing?.product_description || ""}
                            imageUrl={""}
                        />
                    </div>
                    {/* Analytics and Pricing */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Analytics Insights */}
                        {/* <div className="p-6  border rounded-2xl shadow-sm">
                            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                                <TrendingUp className="w-5 h-5 text-blue-600" />
                                Analytics Insights
                            </h2>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Package className="w-4 h-4 text-blue-500" />
                                        Products Sold (Last Week)
                                    </div>
                                    <span className="font-semibold">23</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-green-500" />
                                        Revenue Generated
                                    </div>
                                    <span className="font-semibold text-green-600">$2,069</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Eye className="w-4 h-4 text-purple-500" />
                                        Page Views
                                    </div>
                                    <span className="font-semibold">1,234</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Star className="w-4 h-4 text-yellow-500" />
                                        Validation Score
                                    </div>
                                    <span className="font-semibold">8.5/10</span>
                                </div>
                            </div>
                        </div> */}

                        <div className="p-6  border rounded-2xl shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Package className="w-4 h-4 text-blue-500" />
                                    ASIN
                                </div>
                                <span className="font-semibold">{selectedListing.asin}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Package className="w-4 h-4 text-blue-500" />
                                    SKU
                                </div>
                                <span className="font-semibold">{selectedListing.sku}</span>
                            </div>
                        </div>

                        {/* Pricing Strategy */}
                        <div className="p-6  border rounded-2xl shadow-sm">
                            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                                <Calculator className="w-5 h-5 text-gray-700" />
                                Pricing Strategy
                            </h2>
                            <div className="bg-[#ee8243] text-white font-medium text-center py-6 rounded-xl mb-4 shadow">
                                <div className="text-lg">Coming Soon</div>
                                <div className="text-sm font-normal">AI-Powered Pricing Calculator</div>
                            </div>
                            <button className="w-full border rounded-xl py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                Learn About Pricing Strategies
                            </button>
                        </div>

                        <div className="">
                            <div className=" p-6 border rounded-2xl shadow-sm h-fit mb-5">
                                <h2 className="text-xl font-semibold mb-6">Keywords</h2>

                                {editMode ? (
                                    <textarea
                                        className="w-full h-60 border rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500"
                                        value={
                                            Array.isArray(editListing?.keywords_list)
                                                ? editListing.keywords_list.join(", ")
                                                : editListing?.keywords_list || ""
                                        }
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            handleEditField(
                                                "keywords_list",
                                                val.split(",").map((s) => s.trim())
                                            );
                                        }}
                                        placeholder="Enter keywords separated by commas..."
                                    />
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {(selectedListing?.keywords_list || []).map((keyword: string, idx: number) => (
                                            <span
                                                key={idx}
                                                className="bg-[#fbbd23] text-black text-sm font-medium px-3 py-1 rounded-full shadow-sm"
                                            >
                                                {keyword}
                                            </span>
                                        ))}
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Row - Product Details and Keywords */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Product Details */}


                    {/* Keywords Section */}



                </div>
            </div>
        </div>
    );
};

export default ProductDetail;