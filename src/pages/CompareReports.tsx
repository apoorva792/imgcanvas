import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { GitCompare, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';
import { reportsApi } from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface ComparisonData {
  asin: string;
  sessionsA: number;
  sessionsB: number;
  ordersA: number;
  ordersB: number;
  salesA: number;
  salesB: number;
  conversionA: number;
  conversionB: number;
}

export const CompareReports = () => {
  const [snapshotA, setSnapshotA] = useState('');
  const [snapshotB, setSnapshotB] = useState('');
  const [onlyOptimized, setOnlyOptimized] = useState(false);
  const [comparisonData, setComparisonData] = useState<ComparisonData[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [datesLoading, setDatesLoading] = useState(false);
  const [datesError, setDatesError] = useState<string | null>(null);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [compareMetrics, setCompareMetrics] = useState<any[]>([]);
  const [comparePage, setComparePage] = useState(1);
  const [compareHasMore, setCompareHasMore] = useState(false);
  const PAGE_SIZE = 50;

  useEffect(() => {
    const fetchDates = async () => {
      setDatesLoading(true);
      setDatesError(null);
      try {
        const result = await reportsApi.getAvailableReportDates();
        setAvailableDates(result.available_dates || []);
      } catch (err: any) {
        setDatesError(err.message || 'Failed to fetch report dates.');
      } finally {
        setDatesLoading(false);
      }
    };
    fetchDates();
  }, []);

  // Helper to format date as 'Month YYYY Report (YYYY-MM-DD)'
  const formatReportLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.toLocaleString('default', { month: 'long', year: 'numeric' })} Report (${dateStr})`;
  };

  const openCompareModal = async (page = 1) => {
    setCompareModalOpen(true);
    setCompareLoading(true);
    setCompareError(null);
    setCompareMetrics([]);
    setComparePage(page);
    try {
      const result = await reportsApi.compareReportMetrics(snapshotA, snapshotB, page, PAGE_SIZE);
      // The API returns an array directly
      const metrics = Array.isArray(result) ? result : (result.metrics || []);
      setCompareMetrics(metrics);
      setCompareHasMore(metrics.length === PAGE_SIZE);
    } catch (err: any) {
      setCompareError(err.message || 'Failed to fetch comparison results.');
    } finally {
      setCompareLoading(false);
    }
  };

  // When clicking the button, open modal and fetch page 1
  const handleCompareReports = () => {
    if (!snapshotA || !snapshotB) return;
    openCompareModal(1);
  };

  // Fetch new page when comparePage changes (if modal is open)
  React.useEffect(() => {
    if (compareModalOpen && comparePage > 1) {
      openCompareModal(comparePage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comparePage]);

  const calculatePercentChange = (oldValue: number, newValue: number): number => {
    return ((newValue - oldValue) / oldValue) * 100;
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-8 p-10">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Compare Reports</h2>
        <p className="text-gray-600 mt-2">Compare performance between two business report snapshots to measure optimization impact.</p>
      </div>

      {/* Selection Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <GitCompare className="mr-2 h-5 w-5" />
            Select Reports to Compare
          </CardTitle>
          <CardDescription>
            Choose two business report snapshots to analyze performance changes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="snapshot-a">Snapshot A (Before)</Label>
              <Select value={snapshotA} onValueChange={setSnapshotA}>
                <SelectTrigger>
                  <SelectValue placeholder="Select first snapshot..." />
                </SelectTrigger>
                <SelectContent>
                  {datesLoading ? (
                    <div className="px-4 py-2 text-gray-500">Loading...</div>
                  ) : datesError ? (
                    <div className="px-4 py-2 text-red-500">{datesError}</div>
                  ) : availableDates.length === 0 ? (
                    <div className="px-4 py-2 text-gray-500">No reports found.</div>
                  ) : (
                    availableDates.map((date) => (
                      <SelectItem key={date} value={date}>
                        {formatReportLabel(date)}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="snapshot-b">Snapshot B (After)</Label>
              <Select value={snapshotB} onValueChange={setSnapshotB}>
                <SelectTrigger>
                  <SelectValue placeholder="Select second snapshot..." />
                </SelectTrigger>
                <SelectContent>
                  {datesLoading ? (
                    <div className="px-4 py-2 text-gray-500">Loading...</div>
                  ) : datesError ? (
                    <div className="px-4 py-2 text-red-500">{datesError}</div>
                  ) : availableDates.length === 0 ? (
                    <div className="px-4 py-2 text-gray-500">No reports found.</div>
                  ) : (
                    availableDates.map((date) => (
                      <SelectItem key={date} value={date}>
                        {formatReportLabel(date)}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="only-optimized"
              checked={onlyOptimized}
              onCheckedChange={(checked) => setOnlyOptimized(checked as boolean)}
            />
            <Label htmlFor="only-optimized">
              Only show listings I optimized
            </Label>
          </div>

          <Button
            onClick={handleCompareReports}
            disabled={!snapshotA || !snapshotB || isComparing}
            className="w-full"
          >
            {'Compare Reports'}
          </Button>
        </CardContent>
      </Card>

      {/* Comparison Modal */}
      <Dialog open={compareModalOpen} onOpenChange={setCompareModalOpen}>
        <DialogContent className="w-full max-w-5xl max-h-[90vh] p-0 rounded-xl shadow-2xl bg-white flex flex-col overflow-hidden sm:w-full sm:max-w-5xl border border-gray-200">
          <div className="flex items-center justify-between px-6 pt-6 pb-2 bg-white border-b sticky top-0 z-30">
            <div>
              <DialogTitle className="text-xl font-bold">Comparison Results</DialogTitle>
              <DialogDescription className="text-gray-500">
                Performance changes between {snapshotA} and {snapshotB}
              </DialogDescription>
            </div>
            <button
              onClick={() => setCompareModalOpen(false)}
              aria-label="Close"
              className="text-gray-400 hover:text-gray-700 transition-colors text-2xl font-bold rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              style={{ lineHeight: 1 }}
            >
              &times;
            </button>
          </div>
          {compareLoading ? (
            <div className="text-gray-500 p-8">Loading comparison results...</div>
          ) : compareError ? (
            <div className="text-red-500 p-8">{compareError}</div>
          ) : compareMetrics.length === 0 ? (
            <div className="text-gray-500 py-8 text-center">No comparison data available for these dates.</div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* Detailed Comparison Table */}
              <div className="flex-1 flex flex-col px-6 pb-4">
                <div className="overflow-auto max-h-[50vh] rounded-lg border bg-white">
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
                      {compareMetrics.map((data: any) => {
                        const sessionsA = data.metrics?.total_sessions?.date_1 ?? 0;
                        const sessionsB = data.metrics?.total_sessions?.date_2 ?? 0;
                        const sessionsChange = data.metrics?.total_sessions?.perc_change ?? 0;
                        const ordersA = data.metrics?.total_order_items?.date_1 ?? 0;
                        const ordersB = data.metrics?.total_order_items?.date_2 ?? 0;
                        const ordersChange = data.metrics?.total_order_items?.perc_change ?? 0;
                        const salesA = data.metrics?.ordered_product_sales?.date_1 ?? 0;
                        const salesB = data.metrics?.ordered_product_sales?.date_2 ?? 0;
                        const salesChange = data.metrics?.ordered_product_sales?.perc_change ?? 0;
                        const convA = (data.metrics?.unit_session_percentage?.date_1 ?? 0) * 100;
                        const convB = (data.metrics?.unit_session_percentage?.date_2 ?? 0) * 100;
                        const convChange = data.metrics?.unit_session_percentage?.perc_change ?? 0;
                        return (
                          <tr key={data.child_asin} className="even:bg-gray-50">
                            <td className="font-mono text-base text-gray-900 px-4 py-2 sticky left-0 z-10 bg-white border-b">{data.child_asin}</td>
                            <td className="text-base px-4 py-2 border-b">
                              <div className="flex items-center space-x-2">
                                <span>{sessionsA.toLocaleString()} → {sessionsB.toLocaleString()}</span>
                                <Badge variant={sessionsChange > 0 ? "default" : sessionsChange < 0 ? "destructive" : "secondary"} className="text-xs">
                                  {sessionsChange > 0 ? '+' : ''}{(sessionsChange ?? 0).toFixed(1)}%
                                </Badge>
                              </div>
                            </td>
                            <td className="text-base px-4 py-2 border-b">
                              <div className="flex items-center space-x-2">
                                <span>{ordersA} → {ordersB}</span>
                                <Badge variant={ordersChange > 0 ? "default" : ordersChange < 0 ? "destructive" : "secondary"} className="text-xs">
                                  {ordersChange > 0 ? '+' : ''}{(ordersChange ?? 0).toFixed(1)}%
                                </Badge>
                              </div>
                            </td>
                            <td className="text-base px-4 py-2 border-b">
                              <div className="flex items-center space-x-2">
                                <span>${salesA.toLocaleString()} → ${salesB.toLocaleString()}</span>
                                <Badge variant={salesChange > 0 ? "default" : salesChange < 0 ? "destructive" : "secondary"} className="text-xs">
                                  {salesChange > 0 ? '+' : ''}{(salesChange ?? 0).toFixed(1)}%
                                </Badge>
                              </div>
                            </td>
                            <td className="text-base px-4 py-2 border-b">
                              <div className="flex items-center space-x-2">
                                <span>{convA.toFixed(2)}% → {convB.toFixed(2)}%</span>
                                <Badge variant={convChange > 0 ? "default" : convChange < 0 ? "destructive" : "secondary"} className="text-xs">
                                  {convChange > 0 ? '+' : ''}{(convChange ?? 0).toFixed(1)}%
                                </Badge>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div className="flex justify-center items-center gap-4 py-4 bg-gray-50 border-t sticky bottom-0 z-30 mt-2">
                  <Button variant="outline" size="sm" disabled={comparePage === 1 || compareLoading} onClick={() => setComparePage(p => p - 1)}>Previous</Button>
                  <span className="text-sm">Page {comparePage}</span>
                  <Button variant="outline" size="sm" disabled={!compareHasMore || compareLoading} onClick={() => setComparePage(p => p + 1)}>Next</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
