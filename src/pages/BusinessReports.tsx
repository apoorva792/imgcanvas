
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Calendar, BarChart3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BusinessReport {
  id: string;
  filename: string;
  uploadDate: string;
  asinCount: number;
  reportData: ReportData[];
}

interface ReportData {
  asin: string;
  sessions: number;
  orders: number;
  sales: number;
  conversionRate: number;
}

export const BusinessReports = () => {
  const [reports, setReports] = useState<BusinessReport[]>([
    {
      id: '1',
      filename: 'business-report-dec-2024.csv',
      uploadDate: '2024-12-15',
      asinCount: 156,
      reportData: [
        { asin: 'B08XYZ123', sessions: 1250, orders: 45, sales: 2250, conversionRate: 3.6 },
        { asin: 'B09ABC456', sessions: 980, orders: 32, sales: 1600, conversionRate: 3.3 },
        { asin: 'B07DEF789', sessions: 750, orders: 28, sales: 1400, conversionRate: 3.7 },
      ]
    },
    {
      id: '2',
      filename: 'business-report-nov-2024.csv',
      uploadDate: '2024-11-15',
      asinCount: 142,
      reportData: [
        { asin: 'B08XYZ123', sessions: 1100, orders: 38, sales: 1900, conversionRate: 3.5 },
        { asin: 'B09ABC456', sessions: 850, orders: 25, sales: 1250, conversionRate: 2.9 },
        { asin: 'B07DEF789', sessions: 650, orders: 22, sales: 1100, conversionRate: 3.4 },
      ]
    }
  ]);
  const [selectedReport, setSelectedReport] = useState<BusinessReport | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv') {
      toast({
        title: "Invalid file type",
        description: "Please upload a CSV file.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    // Simulate file processing
    setTimeout(() => {
      const newReport: BusinessReport = {
        id: Date.now().toString(),
        filename: file.name,
        uploadDate: new Date().toISOString().split('T')[0],
        asinCount: Math.floor(Math.random() * 200) + 100,
        reportData: [
          { asin: 'B08XYZ123', sessions: 1350, orders: 52, sales: 2600, conversionRate: 3.9 },
          { asin: 'B09ABC456', sessions: 1080, orders: 38, sales: 1900, conversionRate: 3.5 },
          { asin: 'B07DEF789', sessions: 820, orders: 31, sales: 1550, conversionRate: 3.8 },
        ]
      };

      setReports(prev => [newReport, ...prev]);
      setIsUploading(false);
      
      toast({
        title: "Report uploaded successfully!",
        description: `Processed ${newReport.asinCount} ASINs from ${file.name}`,
      });
    }, 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Business Reports</h2>
        <p className="text-gray-600 mt-2">Upload and manage your Amazon Business Report snapshots for performance tracking.</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload New Report
          </CardTitle>
          <CardDescription>
            Upload your Amazon Business Report CSV to create a new performance snapshot
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="report-upload"
              disabled={isUploading}
            />
            <label htmlFor="report-upload" className="cursor-pointer">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-blue-600 hover:text-blue-500">
                  {isUploading ? 'Processing...' : 'Click to upload'}
                </span>{' '}
                {!isUploading && 'or drag and drop your business report CSV'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                CSV files only. Maximum file size: 10MB
              </p>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Uploaded Reports</CardTitle>
          <CardDescription>Your business report snapshots and performance data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{report.filename}</h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          {new Date(report.uploadDate).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <BarChart3 className="mr-1 h-3 w-3" />
                          {report.asinCount} ASINs
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedReport(selectedReport?.id === report.id ? null : report)}
                  >
                    {selectedReport?.id === report.id ? 'Hide Details' : 'View Details'}
                  </Button>
                </div>
                
                {selectedReport?.id === report.id && (
                  <div className="mt-6 pt-4 border-t">
                    <h5 className="font-medium mb-3">Report Data Sample</h5>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>ASIN</TableHead>
                            <TableHead>Sessions</TableHead>
                            <TableHead>Orders</TableHead>
                            <TableHead>Sales ($)</TableHead>
                            <TableHead>Conversion Rate</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {report.reportData.map((data) => (
                            <TableRow key={data.asin}>
                              <TableCell className="font-mono">{data.asin}</TableCell>
                              <TableCell>{data.sessions.toLocaleString()}</TableCell>
                              <TableCell>{data.orders}</TableCell>
                              <TableCell>${data.sales.toLocaleString()}</TableCell>
                              <TableCell>
                                <Badge variant={data.conversionRate >= 3.5 ? "default" : "secondary"}>
                                  {data.conversionRate}%
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
