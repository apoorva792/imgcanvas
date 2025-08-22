import React from 'react';
import { Upload, FileText } from 'lucide-react';
import { GetAllBulkListings } from '@/components/AllBulkListings';
import { AllManualListings } from '@/components/AllManualListings';
import { useParams } from 'react-router-dom';

export const AllListings = () => {
    const { type } = useParams<{ type: string }>();

    return (
        <div className="space-y-8 p-10">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900">All Listings Overview</h2>
                    <p className="text-gray-600 mt-2">
                        Browse and manage all your Amazon listings in one place.
                    </p>
                </div>
            </div>

            {/* Render based on type param */}
            {type === "bulk" ? (
                <div className="space-y-6">
                    <div className="flex items-center space-x-2">
                        <Upload className="h-5 w-5 text-purple-600" />
                        <h3 className="text-xl font-semibold">Bulk CSV Listings</h3>
                    </div>
                    <GetAllBulkListings />
                </div>
            ) : type === "manual" ? (
                <div className="space-y-6">
                    <div className="flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-purple-600" />
                        <h3 className="text-xl font-semibold">Manual Listings</h3>
                    </div>
                    <AllManualListings />
                </div>
            ) : (
                <p className="text-gray-600">Please select either Bulk or Manual listings.</p>
            )}
        </div>
    );
};
