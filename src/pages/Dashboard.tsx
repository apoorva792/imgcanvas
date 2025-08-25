import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Upload, BarChart3, TrendingUp, FileText, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const navigate = useNavigate();

  const stats = [
    { name: 'Listings Optimized', value: '1,247', icon: Zap, change: '+12%' },
    { name: 'CSV Files Processed', value: '89', icon: FileText, change: '+5%' },
    { name: 'Reports Tracked', value: '34', icon: BarChart3, change: '+8%' },
    { name: 'ASINs Monitored', value: '5,621', icon: TrendingUp, change: '+15%' },
  ];

  return (
    <div className="space-y-8 m-10">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-2">Welcome back! Here's your listing optimization overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-[#ee8243]">{stat.change} from last month</p>
                </div>
                <div className="h-12 w-12 bg-[#fff4e5] rounded-lg flex items-center justify-center">
                  <stat.icon className="h-6 w-6 text-[#ee8243]" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/app/optimize')}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="mr-2 h-5 w-5 text-[#ee8243]" />
              Optimize New Listings
            </CardTitle>
            <CardDescription>
              Upload CSV files or manually enter products to generate AI-optimized listings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full">Get Started</Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/app/reports')}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Upload className="mr-2 h-5 w-5 text-[#ee8243]" />
              Upload Business Report
            </CardTitle>
            <CardDescription>
              Upload Amazon Business Reports to track and compare your ASIN performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">Upload Report</Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/app/compare')}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5 text-[#ee8243]" />
              Compare Performance
            </CardTitle>
            <CardDescription>
              Compare before and after optimization results to measure impact
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">Compare Reports</Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest listing optimization activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { action: 'Optimized 24 listings', time: '2 hours ago', type: 'optimization' },
              { action: 'Uploaded business report Q4-2024.csv', time: '5 hours ago', type: 'upload' },
              { action: 'Compared Dec vs Nov performance', time: '1 day ago', type: 'comparison' },
              { action: 'Generated listing for ASIN B08XYZ123', time: '2 days ago', type: 'manual' },
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-4 py-2">
                <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
