import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, Search } from 'lucide-react';
import { BulkCategoryLookup } from '../components/BulkCategoryLookup';
import { ManualCategoryLookup } from '../components/ManualCategoryLookup';

export const CategoryLookup = () => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Category & HSN Code Lookup</h2>
        <p className="text-gray-600 mt-2">Find the correct Amazon browse node, HSN code, and category classification for your products.</p>
      </div>

      <Tabs defaultValue="bulk" className="space-y-6 ">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="bulk" className="flex items-center space-x-2">
            <Upload className="h-4 w-4" />
            <span>Bulk CSV Upload</span>
          </TabsTrigger>
          <TabsTrigger value="manual" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Manual Entry</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bulk">
          <BulkCategoryLookup />
        </TabsContent>

        <TabsContent value="manual">
          <ManualCategoryLookup />
        </TabsContent>
      </Tabs>
    </div>
  );
}; 