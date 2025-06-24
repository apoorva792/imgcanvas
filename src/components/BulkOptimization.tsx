
import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface OptimizedListing {
  asin: string;
  sku: string;
  oldTitle: string;
  newTitle: string;
  bullets: string[];
  backendTerms: string;
}

export const BulkOptimization = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [optimizedListings, setOptimizedListings] = useState<OptimizedListing[]>([]);
  const { toast } = useToast();

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv') {
        toast({
          title: "Invalid file type",
          description: "Please upload a CSV file.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  }, [toast]);

  const processFile = async () => {
    if (!file) return;
    
    setIsProcessing(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockData: OptimizedListing[] = [
        {
          asin: 'B08XYZ123',
          sku: 'SKU-001',
          oldTitle: 'Basic Kitchen Knife Set',
          newTitle: 'Professional Kitchen Knife Set - Ultra Sharp German Steel - 8-Piece Premium Cutlery with Block',
          bullets: [
            'Professional grade German stainless steel construction',
            'Ultra-sharp precision cutting edge for effortless slicing',
            'Ergonomic handles for comfortable grip and control',
            'Complete 8-piece set includes all essential knives',
            'Elegant wooden block for organized storage'
          ],
          backendTerms: 'kitchen knives professional chef cutlery german steel sharp cooking tools'
        },
        {
          asin: 'B09ABC456',
          sku: 'SKU-002',
          oldTitle: 'Wireless Earbuds',
          newTitle: 'Wireless Bluetooth Earbuds - 24H Playtime, IPX7 Waterproof, Premium Sound Quality',
          bullets: [
            '24-hour extended playtime with charging case',
            'IPX7 waterproof rating for workout and rain protection',
            'Premium Hi-Fi stereo sound with deep bass',
            'Instant pairing and stable Bluetooth 5.0 connection',
            'Comfortable secure fit for all-day wear'
          ],
          backendTerms: 'wireless earbuds bluetooth headphones waterproof sports music audio'
        }
      ];
      
      setOptimizedListings(mockData);
      setIsProcessing(false);
      
      toast({
        title: "Optimization complete!",
        description: `Successfully optimized ${mockData.length} listings.`,
      });
    }, 3000);
  };

  const downloadCSV = () => {
    const headers = ['ASIN', 'SKU', 'Old Title', 'New Title', 'Bullet 1', 'Bullet 2', 'Bullet 3', 'Bullet 4', 'Bullet 5', 'Backend Terms'];
    const csvContent = [
      headers.join(','),
      ...optimizedListings.map(listing => [
        listing.asin,
        listing.sku,
        `"${listing.oldTitle}"`,
        `"${listing.newTitle}"`,
        ...listing.bullets.map(bullet => `"${bullet}"`),
        `"${listing.backendTerms}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optimized-listings.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload Product CSV
          </CardTitle>
          <CardDescription>
            Upload your product data CSV file. Required columns: ASIN, SKU, Title, Description
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm font-medium">{file.name}</span>
                <Badge variant="secondary">{(file.size / 1024).toFixed(1)} KB</Badge>
              </div>
              <Button onClick={processFile} disabled={isProcessing}>
                {isProcessing ? 'Processing...' : 'Optimize Listings'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {optimizedListings.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Optimized Listings</CardTitle>
                <CardDescription>
                  AI-generated listings ready for export or further editing
                </CardDescription>
              </div>
              <Button onClick={downloadCSV} className="flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Download CSV</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ASIN</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Old Title</TableHead>
                    <TableHead>New Title</TableHead>
                    <TableHead>Bullets</TableHead>
                    <TableHead>Backend Terms</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {optimizedListings.map((listing) => (
                    <TableRow key={listing.asin}>
                      <TableCell className="font-mono">{listing.asin}</TableCell>
                      <TableCell className="font-mono">{listing.sku}</TableCell>
                      <TableCell className="max-w-xs truncate">{listing.oldTitle}</TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate font-medium text-blue-600">
                          {listing.newTitle}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-sm">
                        <div className="space-y-1">
                          {listing.bullets.slice(0, 2).map((bullet, index) => (
                            <div key={index} className="text-xs text-gray-600 truncate">
                              • {bullet}
                            </div>
                          ))}
                          {listing.bullets.length > 2 && (
                            <div className="text-xs text-gray-400">
                              +{listing.bullets.length - 2} more
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-xs text-gray-600">
                        {listing.backendTerms}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
