
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, Zap } from 'lucide-react';
import { BulkOptimization } from '../components/BulkOptimization';
import { ManualOptimization } from '../components/ManualOptimization';
import { GetAllBulkListings } from '@/components/AllBulkListings';
import { AllManualListings } from '@/components/AllManualListings';
import { useParams } from 'react-router-dom';


export const AllListings = () => {
    const { type } = useParams();

    return (
        <div className="space-y-8">
            <div className='flex justify-between items-center'>
                <div>
                    <h2 className="text-3xl font-bold text-gray-900">All Listings Overview</h2>
                    <p className="text-gray-600 mt-2">
                        Browse and manage all your Amazon listings in one place.
                    </p>
                </div>



            </div>

            <Tabs defaultValue={type} className="space-y-6 ">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="bulk" className="flex items-center space-x-2">
                        <Upload className="h-4 w-4" />
                        <span>Bulk CSV Listings</span>
                    </TabsTrigger>
                    <TabsTrigger value="manual" className="flex items-center space-x-2">
                        <FileText className="h-4 w-4" />
                        <span>Manual Listings</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="bulk">
                    {/* <BulkOptimization /> */}
                    <GetAllBulkListings />
                </TabsContent>

                <TabsContent value="manual">
                    {/* <ManualOptimization /> */}
                    <AllManualListings />
                </TabsContent>
            </Tabs>
        </div>
    );
};
