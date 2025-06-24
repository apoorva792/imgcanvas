
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { GitCompare, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';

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

  const snapshots = [
    { id: 'dec-2024', name: 'December 2024 Report', date: '2024-12-15' },
    { id: 'nov-2024', name: 'November 2024 Report', date: '2024-11-15' },
    { id: 'oct-2024', name: 'October 2024 Report', date: '2024-10-15' },
  ];

  const compareReports = async () => {
    if (!snapshotA || !snapshotB) return;

    setIsComparing(true);

    // Simulate API call
    setTimeout(() => {
      const mockData: ComparisonData[] = [
        {
          asin: 'B08XYZ123',
          sessionsA: 1100,
          sessionsB: 1350,
          ordersA: 38,
          ordersB: 52,
          salesA: 1900,
          salesB: 2600,
          conversionA: 3.5,
          conversionB: 3.9
        },
        {
          asin: 'B09ABC456',
          sessionsA: 850,
          sessionsB: 1080,
          ordersA: 25,
          ordersB: 38,
          salesA: 1250,
          salesB: 1900,
          conversionA: 2.9,
          conversionB: 3.5
        },
        {
          asin: 'B07DEF789',
          sessionsA: 650,
          sessionsB: 820,
          ordersA: 22,
          ordersB: 31,
          salesA: 1100,
          salesB: 1550,
          conversionA: 3.4,
          conversionB: 3.8
        },
      ];

      setComparisonData(mockData);
      setIsComparing(false);
    }, 2000);
  };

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
    <div className="space-y-8">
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
                  {snapshots.map((snapshot) => (
                    <SelectItem key={snapshot.id} value={snapshot.id}>
                      {snapshot.name} ({snapshot.date})
                    </SelectItem>
                  ))}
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
                  {snapshots.map((snapshot) => (
                    <SelectItem key={snapshot.id} value={snapshot.id}>
                      {snapshot.name} ({snapshot.date})
                    </SelectItem>
                  ))}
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
            onClick={compareReports}
            disabled={!snapshotA || !snapshotB || isComparing}
            className="w-full"
          >
            {isComparing ? 'Comparing Reports...' : 'Compare Reports'}
          </Button>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      {comparisonData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Comparison Results</CardTitle>
            <CardDescription>
              Performance changes between {snapshots.find(s => s.id === snapshotA)?.name} and {snapshots.find(s => s.id === snapshotB)?.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              {[
                { 
                  metric: 'Total Sessions', 
                  valueA: comparisonData.reduce((sum, item) => sum + item.sessionsA, 0),
                  valueB: comparisonData.reduce((sum, item) => sum + item.sessionsB, 0)
                },
                { 
                  metric: 'Total Orders', 
                  valueA: comparisonData.reduce((sum, item) => sum + item.ordersA, 0),
                  valueB: comparisonData.reduce((sum, item) => sum + item.ordersB, 0)
                },
                { 
                  metric: 'Total Sales', 
                  valueA: comparisonData.reduce((sum, item) => sum + item.salesA, 0),
                  valueB: comparisonData.reduce((sum, item) => sum + item.salesB, 0)
                },
                { 
                  metric: 'Avg Conversion', 
                  valueA: comparisonData.reduce((sum, item) => sum + item.conversionA, 0) / comparisonData.length,
                  valueB: comparisonData.reduce((sum, item) => sum + item.conversionB, 0) / comparisonData.length
                }
              ].map((summary) => {
                const change = calculatePercentChange(summary.valueA, summary.valueB);
                return (
                  <Card key={summary.metric}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">{summary.metric}</p>
                          <p className="text-lg font-semibold">
                            {summary.metric.includes('Sales') ? '$' : ''}
                            {summary.metric.includes('Conversion') 
                              ? summary.valueB.toFixed(1) + '%'
                              : summary.valueB.toLocaleString()
                            }
                          </p>
                          <div className={`flex items-center text-sm ${getChangeColor(change)}`}>
                            {getChangeIcon(change)}
                            <span className="ml-1">{change > 0 ? '+' : ''}{change.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Detailed Comparison Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ASIN</TableHead>
                    <TableHead>Sessions Change</TableHead>
                    <TableHead>Orders Change</TableHead>
                    <TableHead>Sales Change</TableHead>
                    <TableHead>Conversion Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonData.map((data) => {
                    const sessionsChange = calculatePercentChange(data.sessionsA, data.sessionsB);
                    const ordersChange = calculatePercentChange(data.ordersA, data.ordersB);
                    const salesChange = calculatePercentChange(data.salesA, data.salesB);
                    const conversionChange = calculatePercentChange(data.conversionA, data.conversionB);

                    return (
                      <TableRow key={data.asin}>
                        <TableCell className="font-mono">{data.asin}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span>{data.sessionsA.toLocaleString()} → {data.sessionsB.toLocaleString()}</span>
                            <Badge variant={sessionsChange > 0 ? "default" : "destructive"} className="text-xs">
                              {sessionsChange > 0 ? '+' : ''}{sessionsChange.toFixed(1)}%
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span>{data.ordersA} → {data.ordersB}</span>
                            <Badge variant={ordersChange > 0 ? "default" : "destructive"} className="text-xs">
                              {ordersChange > 0 ? '+' : ''}{ordersChange.toFixed(1)}%
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span>${data.salesA.toLocaleString()} → ${data.salesB.toLocaleString()}</span>
                            <Badge variant={salesChange > 0 ? "default" : "destructive"} className="text-xs">
                              {salesChange > 0 ? '+' : ''}{salesChange.toFixed(1)}%
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span>{data.conversionA}% → {data.conversionB}%</span>
                            <Badge variant={conversionChange > 0 ? "default" : "destructive"} className="text-xs">
                              {conversionChange > 0 ? '+' : ''}{conversionChange.toFixed(1)}%
                            </Badge>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
