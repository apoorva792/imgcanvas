import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Calendar, BarChart3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { reportsApi } from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface BusinessReport {
  id: string;
  filename: string;
  uploadDate: string;
  asinCount: number;
  reportData: ReportData[];
}

interface ReportData {
  id: number;
  user_id: string;
  parent_asin: string;
  child_asin: string;
  title: string;
  sku: string;
  total_sessions: number;
  total_sessions_b2b: number;
  total_session_percentage: number;
  total_session_b2b_percentage: number;
  total_page_views: number;
  total_page_views_b2b: number;
  total_page_views_percentage: number;
  total_page_views_b2b_percentage: number;
  featured_offer_percentage: number;
  featured_offer_b2b_percentage: number;
  units_ordered: number;
  units_ordered_b2b: number;
  unit_session_percentage: number;
  unit_session_b2b_percentage: number;
  ordered_product_sales: number;
  ordered_product_b2b_sales: number;
  total_order_items: number;
  total_order_b2b_items: number;
  created_at: string;
}

export const BusinessReports = () => {
  const [reports, setReports] = useState<BusinessReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<BusinessReport | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [datesLoading, setDatesLoading] = useState(false);
  const [datesError, setDatesError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState<string | null>(null);
  const [modalData, setModalData] = useState<ReportData[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalPage, setModalPage] = useState(1);
  const [modalHasMore, setModalHasMore] = useState(false);
  const PAGE_SIZE = 50;

  useEffect(() => {
    const fetchDates = async () => {
      setDatesLoading(true);
      setDatesError(null);
      try {
        const result = await reportsApi.getAvailableReportDates();
        setAvailableDates(result.available_dates || []);
      } catch (err: any) {
        setDatesError(err.message || 'Failed to fetch available report dates.');
      } finally {
        setDatesLoading(false);
      }
    };
    fetchDates();
  }, []);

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

    try {
      const result = await reportsApi.uploadReportCsv(file);
      // Optionally, you can update the reports list here if the API returns the new report info
      toast({
        title: "Report uploaded successfully!",
        description: result.message || `Processed report from ${file.name}`,
      });
      // Optionally, refresh reports list from backend here
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "An error occurred while uploading the report.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Fetch report data for a date and page
  const fetchModalData = async (date: string, page: number) => {
    setModalLoading(true);
    setModalError(null);
    setModalData([]);
    try {
      const result = await reportsApi.getReportByDate(date, page, PAGE_SIZE);
      // Handle both array and { data: [...] } response
      const data = Array.isArray(result) ? result : result?.data || [];
      setModalData(data);
      setModalHasMore(data.length === PAGE_SIZE);
    } catch (err: any) {
      setModalError(err.message || 'Failed to fetch report data.');
    } finally {
      setModalLoading(false);
    }
  };

  // Open modal and fetch first page
  const openModalForDate = (date: string) => {
    setModalOpen(true);
    setModalDate(date);
    setModalPage(1);
    fetchModalData(date, 1);
  };

  // Fetch new page when modalPage changes
  useEffect(() => {
    if (modalOpen && modalDate) {
      fetchModalData(modalDate, modalPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalPage]);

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
          {/* Available Report Dates Styled Like Reports */}
          {availableDates.length > 0 && (
            <div className="space-y-4 mb-8">
              {availableDates.map(date => (
                <div key={date} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{new Date(date).toLocaleDateString()}</h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          Date Uploaded
                        </div>
                        <div className="flex items-center">
                          <BarChart3 className="mr-1 h-3 w-3" />
                          Business Report
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => openModalForDate(date)}>View Details</Button>
                </div>
              ))}
            </div>
          )}
          {/* Modal for report details */}
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogContent className="w-full max-w-4xl max-h-[80vh] p-0 rounded-xl shadow-2xl bg-white flex flex-col overflow-hidden sm:w-full sm:max-w-4xl border border-gray-200">
              <div className="flex items-center justify-between px-6 pt-6 pb-2 bg-white border-b sticky top-0 z-30">
                <div>
                  <DialogTitle className="text-xl font-bold">Report Details</DialogTitle>
                  <DialogDescription className="text-gray-500">
                    {modalDate && `Business Report for ${new Date(modalDate).toLocaleDateString()}`}
                  </DialogDescription>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                  className="text-gray-400 hover:text-gray-700 transition-colors text-2xl font-bold rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  style={{ lineHeight: 1 }}
                >
                  &times;
                </button>
              </div>
              {modalLoading ? (
                <div className="text-gray-500 p-8">Loading report data...</div>
              ) : modalError ? (
                <div className="text-red-500 p-8">{modalError}</div>
              ) : modalData.length === 0 ? (
                <div className="text-gray-500 py-8 text-center">No report data available for this date.</div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <div className="mt-6 pt-4 border-t px-6 flex-1 flex flex-col">
                    <h5 className="font-medium mb-3 text-lg">Report Data</h5>
                    <div className="overflow-auto max-h-[60vh] rounded-lg border bg-white">
                      <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 sticky top-0 z-20 shadow-sm">
                          <tr>
                            <th className="sticky left-0 z-30 bg-gray-50 px-4 py-2 text-left font-semibold border-b">ASIN</th>
                            <th className="px-4 py-2 text-left font-semibold border-b">Sessions</th>
                            <th className="px-4 py-2 text-left font-semibold border-b">Orders</th>
                            <th className="px-4 py-2 text-left font-semibold border-b">Sales ($)</th>
                            <th className="px-4 py-2 text-left font-semibold border-b">Conversion Rate</th>
                          </tr>
                        </thead>
                        <tbody>
                          {modalData.map((data) => (
                            <tr key={data.child_asin} className="even:bg-gray-50">
                              <td className="font-mono text-base text-gray-900 px-4 py-2 sticky left-0 z-10 bg-white border-b" title={data.title || ''}>{data.child_asin}</td>
                              <td className="text-base px-4 py-2 border-b">{data.total_sessions?.toLocaleString?.() ?? data.total_sessions}</td>
                              <td className="text-base px-4 py-2 border-b">{data.total_order_items}</td>
                              <td className="text-base px-4 py-2 border-b">${data.ordered_product_sales?.toLocaleString?.() ?? data.ordered_product_sales}</td>
                              <td className="text-base px-4 py-2 border-b">
                                <Badge 
                                  variant={(data.unit_session_percentage * 100) >= 3.5 ? "default" : "secondary"}
                                  className="px-3"
                                >
                                  {((data.unit_session_percentage * 100) || 0).toFixed(1)}%
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* Pagination */}
                  <div className="flex justify-center items-center gap-4 py-4 bg-gray-50 border-t sticky bottom-0 z-30">
                    <Button variant="outline" size="sm" disabled={modalPage === 1 || modalLoading} onClick={() => setModalPage(p => p - 1)}>Previous</Button>
                    <span className="text-sm">Page {modalPage}</span>
                    <Button variant="outline" size="sm" disabled={!modalHasMore || modalLoading} onClick={() => setModalPage(p => p + 1)}>Next</Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
          {/* Sample Reports List */}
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
                    <h5 className="font-medium mb-3">Report Data</h5>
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
                            <TableRow key={data.child_asin}>
                              <TableCell className="font-mono">{data.child_asin}</TableCell>
                              <TableCell>{data.total_sessions?.toLocaleString?.() ?? data.total_sessions}</TableCell>
                              <TableCell>{data.total_order_items}</TableCell>
                              <TableCell>${data.ordered_product_sales?.toLocaleString?.() ?? data.ordered_product_sales}</TableCell>
                              <TableCell>
                                <Badge 
                                  variant={(data.unit_session_percentage * 100) >= 3.5 ? "default" : "secondary"}
                                  className="px-3"
                                >
                                  {((data.unit_session_percentage * 100) || 0).toFixed(1)}%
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
