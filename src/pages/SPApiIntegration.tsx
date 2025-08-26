
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Settings, Plug, AlertCircle, CheckCircle, Download, Upload as UploadIcon } from 'lucide-react';

export const SPApiIntegration = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [credentials, setCredentials] = useState({
    clientId: '',
    clientSecret: '',
    refreshToken: '',
    marketplaceId: ''
  });

  const handleConnect = () => {
    // Simulate connection process
    setTimeout(() => {
      setIsConnected(true);
    }, 2000);
  };

  return (
    <div className="space-y-8 p-10">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">SP-API Integration</h2>
        <p className="text-gray-600 mt-2">Connect your Amazon Seller account to sync listings and performance data automatically.</p>
      </div>

      {/* Coming Soon Alert */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Coming Soon!</strong> SP-API integration is currently in development. This preview shows the planned functionality.
        </AlertDescription>
      </Alert>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Plug className="mr-2 h-5 w-5" />
              Connection Status
            </div>
            <Badge variant={isConnected ? "default" : "secondary"}>
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </CardTitle>
          <CardDescription>
            {isConnected
              ? "Your Amazon Seller account is connected and ready for data sync."
              : "Connect your Amazon Seller account to enable automatic listing sync."
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isConnected ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="client-id">Client ID</Label>
                  <Input
                    id="client-id"
                    value={credentials.clientId}
                    onChange={(e) => setCredentials({ ...credentials, clientId: e.target.value })}
                    placeholder="amzn1.application-oa2-client..."
                  />
                </div>
                <div>
                  <Label htmlFor="client-secret">Client Secret</Label>
                  <Input
                    id="client-secret"
                    type="password"
                    value={credentials.clientSecret}
                    onChange={(e) => setCredentials({ ...credentials, clientSecret: e.target.value })}
                    placeholder="Enter your client secret"
                  />
                </div>
                <div>
                  <Label htmlFor="refresh-token">Refresh Token</Label>
                  <Input
                    id="refresh-token"
                    value={credentials.refreshToken}
                    onChange={(e) => setCredentials({ ...credentials, refreshToken: e.target.value })}
                    placeholder="Atzr|IwEBIA..."
                  />
                </div>
                <div>
                  <Label htmlFor="marketplace-id">Marketplace ID</Label>
                  <Input
                    id="marketplace-id"
                    value={credentials.marketplaceId}
                    onChange={(e) => setCredentials({ ...credentials, marketplaceId: e.target.value })}
                    placeholder="ATVPDKIKX0DER (US)"
                  />
                </div>
              </div>
              <Button onClick={handleConnect} className="w-full">
                Connect to Amazon SP-API
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <p className="font-medium">Successfully connected to Amazon SP-API</p>
                <p className="text-sm text-gray-600">Last synced: 2 hours ago</p>
              </div>
              <Button variant="outline" size="sm">
                Disconnect
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className={!isConnected ? "opacity-50" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Download className="mr-2 h-5 w-5 text-blue-600" />
              Import Listings
            </CardTitle>
            <CardDescription>
              Automatically fetch your current Amazon listings for optimization
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Total ASINs available:</span>
                <span className="font-medium">1,247</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Last import:</span>
                <span className="text-gray-600">Never</span>
              </div>
            </div>
            <Button disabled={!isConnected} className="w-full">
              Import All Listings
            </Button>
          </CardContent>
        </Card>

        <Card className={!isConnected ? "opacity-50" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <UploadIcon className="mr-2 h-5 w-5 text-green-600" />
              Push Optimizations
            </CardTitle>
            <CardDescription>
              Automatically update your Amazon listings with optimized content
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Pending optimizations:</span>
                <span className="font-medium">24</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Last push:</span>
                <span className="text-gray-600">2 days ago</span>
              </div>
            </div>
            <Button disabled={!isConnected} variant="outline" className="w-full">
              Push Pending Changes
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Sync Settings */}
      <Card className={!isConnected ? "opacity-50" : ""}>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Sync Settings
          </CardTitle>
          <CardDescription>
            Configure how and when your listings are synchronized
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Auto Import Schedule</Label>
              <select disabled={!isConnected} className="w-full p-2 border rounded-md bg-white">
                <option>Daily at 2:00 AM</option>
                <option>Weekly on Sunday</option>
                <option>Manual only</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Auto Push Updates</Label>
              <select disabled={!isConnected} className="w-full p-2 border rounded-md bg-white">
                <option>Manual approval required</option>
                <option>Auto-push after review</option>
                <option>Disabled</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Notification Preferences</Label>
              <select disabled={!isConnected} className="w-full p-2 border rounded-md bg-white">
                <option>All sync events</option>
                <option>Errors only</option>
                <option>Disabled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      {!isConnected && (
        <Card>
          <CardHeader>
            <CardTitle>Setup Instructions</CardTitle>
            <CardDescription>
              Follow these steps to connect your Amazon Seller account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">1</div>
                <div>
                  <p className="font-medium">Register your application</p>
                  <p className="text-gray-600">Go to Amazon Developer Central and register a new SP-API application</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">2</div>
                <div>
                  <p className="font-medium">Generate credentials</p>
                  <p className="text-gray-600">Obtain your Client ID, Client Secret, and generate a Refresh Token</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">3</div>
                <div>
                  <p className="font-medium">Configure permissions</p>
                  <p className="text-gray-600">Ensure your application has access to Listings Management and Reports APIs</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">4</div>
                <div>
                  <p className="font-medium">Enter credentials above</p>
                  <p className="text-gray-600">Fill in the form above with your SP-API credentials and connect</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
