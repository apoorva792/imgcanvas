
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, Zap } from 'lucide-react';
import { BulkOptimization } from '../components/BulkOptimization';
import { ManualOptimization } from '../components/ManualOptimization';
import { GetAllBulkListings } from '@/components/AllBulkListings';
import { AllManualListings } from '@/components/AllManualListings';


export const OptimizeListings = () => {

  return (
    <div className="space-y-8 p-10">
      <div className='flex justify-between items-center'>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Optimize Listings</h2>
          <p className="text-gray-600 mt-2">Generate AI-optimized Amazon listings for better visibility and sales.</p>
        </div>


      </div>

      <Tabs defaultValue="bulk" className="space-y-6 ">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="bulk" className="flex items-center space-x-2 ">
            <Upload className="h-4 w-4" />
            <span>Bulk CSV Upload</span>
          </TabsTrigger>
          <TabsTrigger value="manual" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Manual Entry</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bulk">
          <BulkOptimization />
          {/* <GetAllBulkListings /> */}
        </TabsContent>

        <TabsContent value="manual">
          <ManualOptimization />
          {/* <AllManualListings /> */}
        </TabsContent>
      </Tabs>
    </div>
  );
};
