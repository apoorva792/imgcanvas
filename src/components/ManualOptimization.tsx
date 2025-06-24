
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Zap, Save, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GeneratedKeywords {
  primary: string[];
  secondary: string[];
  longtail: string[];
}

interface GeneratedListing {
  title: string;
  bullets: string[];
  description: string;
  backendTerms: string;
}

export const ManualOptimization = () => {
  const [step, setStep] = useState(1);
  const [productTitle, setProductTitle] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [keywords, setKeywords] = useState<GeneratedKeywords | null>(null);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [generatedListing, setGeneratedListing] = useState<GeneratedListing | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const generateKeywords = async () => {
    if (!productTitle.trim() || !productDescription.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide both product title and description.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockKeywords: GeneratedKeywords = {
        primary: ['wireless', 'bluetooth', 'earbuds', 'headphones', 'audio'],
        secondary: ['waterproof', 'sports', 'fitness', 'workout', 'music'],
        longtail: ['wireless bluetooth earbuds', 'waterproof sports headphones', 'long battery life earbuds']
      };
      
      setKeywords(mockKeywords);
      setStep(2);
      setIsGenerating(false);
    }, 2000);
  };

  const handleKeywordToggle = (keyword: string) => {
    setSelectedKeywords(prev => 
      prev.includes(keyword) 
        ? prev.filter(k => k !== keyword)
        : [...prev, keyword]
    );
  };

  const generateListing = async () => {
    setIsGenerating(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockListing: GeneratedListing = {
        title: 'Wireless Bluetooth Earbuds - 24H Playtime, IPX7 Waterproof, Premium Sound Quality',
        bullets: [
          '24-hour extended playtime with charging case',
          'IPX7 waterproof rating for workout and rain protection',
          'Premium Hi-Fi stereo sound with deep bass',
          'Instant pairing and stable Bluetooth 5.0 connection',
          'Comfortable secure fit for all-day wear'
        ],
        description: 'Experience premium audio quality with our wireless Bluetooth earbuds. Featuring 24-hour playtime, IPX7 waterproof protection, and crystal-clear sound, these earbuds are perfect for workouts, commuting, and everyday use.',
        backendTerms: selectedKeywords.join(' ')
      };
      
      setGeneratedListing(mockListing);
      setStep(3);
      setIsGenerating(false);
      
      toast({
        title: "Listing generated!",
        description: "Your optimized listing is ready for review and editing.",
      });
    }, 2000);
  };

  const saveListing = () => {
    toast({
      title: "Listing saved!",
      description: "Your optimized listing has been saved successfully.",
    });
  };

  const exportListing = () => {
    if (!generatedListing) return;
    
    const csvContent = [
      'Field,Content',
      `Title,"${generatedListing.title}"`,
      `Bullet 1,"${generatedListing.bullets[0] || ''}"`,
      `Bullet 2,"${generatedListing.bullets[1] || ''}"`,
      `Bullet 3,"${generatedListing.bullets[2] || ''}"`,
      `Bullet 4,"${generatedListing.bullets[3] || ''}"`,
      `Bullet 5,"${generatedListing.bullets[4] || ''}"`,
      `Description,"${generatedListing.description}"`,
      `Backend Terms,"${generatedListing.backendTerms}"`
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manual-listing.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Product Input */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Product Information</CardTitle>
            <CardDescription>
              Provide your product details to generate optimized keywords and listings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Product Title</Label>
              <Input
                id="title"
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
                placeholder="Enter your current product title..."
              />
            </div>
            
            <div>
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="Describe your product features, benefits, and use cases..."
                rows={4}
              />
            </div>
            
            <Button onClick={generateKeywords} disabled={isGenerating} className="w-full">
              {isGenerating ? 'Generating Keywords...' : 'Generate Keywords'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Keyword Selection */}
      {step === 2 && keywords && (
        <Card>
          <CardHeader>
            <CardTitle>Select Keywords</CardTitle>
            <CardDescription>
              Choose the most relevant keywords for your listing optimization
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-medium mb-3">Primary Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.primary.map((keyword) => (
                  <div key={keyword} className="flex items-center space-x-2">
                    <Checkbox
                      id={keyword}
                      checked={selectedKeywords.includes(keyword)}
                      onCheckedChange={() => handleKeywordToggle(keyword)}
                    />
                    <Label htmlFor={keyword} className="cursor-pointer">
                      <Badge variant="default">{keyword}</Badge>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Secondary Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.secondary.map((keyword) => (
                  <div key={keyword} className="flex items-center space-x-2">
                    <Checkbox
                      id={keyword}
                      checked={selectedKeywords.includes(keyword)}
                      onCheckedChange={() => handleKeywordToggle(keyword)}
                    />
                    <Label htmlFor={keyword} className="cursor-pointer">
                      <Badge variant="secondary">{keyword}</Badge>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Long-tail Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.longtail.map((keyword) => (
                  <div key={keyword} className="flex items-center space-x-2">
                    <Checkbox
                      id={keyword}
                      checked={selectedKeywords.includes(keyword)}
                      onCheckedChange={() => handleKeywordToggle(keyword)}
                    />
                    <Label htmlFor={keyword} className="cursor-pointer">
                      <Badge variant="outline">{keyword}</Badge>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button 
                onClick={generateListing} 
                disabled={selectedKeywords.length === 0 || isGenerating}
                className="flex-1"
              >
                <Zap className="mr-2 h-4 w-4" />
                {isGenerating ? 'Generating Listing...' : 'Generate Listing'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Generated Listing */}
      {step === 3 && generatedListing && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Listing</CardTitle>
            <CardDescription>
              Review and edit your AI-optimized listing before saving
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="gen-title">Optimized Title</Label>
              <Textarea
                id="gen-title"
                value={generatedListing.title}
                onChange={(e) => setGeneratedListing({
                  ...generatedListing,
                  title: e.target.value
                })}
                rows={2}
              />
            </div>
            
            <div>
              <Label>Bullet Points</Label>
              <div className="space-y-2">
                {generatedListing.bullets.map((bullet, index) => (
                  <div key={index}>
                    <Label htmlFor={`bullet-${index}`} className="text-sm text-gray-600">
                      Bullet {index + 1}
                    </Label>
                    <Textarea
                      id={`bullet-${index}`}
                      value={bullet}
                      onChange={(e) => {
                        const newBullets = [...generatedListing.bullets];
                        newBullets[index] = e.target.value;
                        setGeneratedListing({
                          ...generatedListing,
                          bullets: newBullets
                        });
                      }}
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <Label htmlFor="gen-description">Product Description</Label>
              <Textarea
                id="gen-description"
                value={generatedListing.description}
                onChange={(e) => setGeneratedListing({
                  ...generatedListing,
                  description: e.target.value
                })}
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="backend-terms">Backend Search Terms</Label>
              <Textarea
                id="backend-terms"
                value={generatedListing.backendTerms}
                onChange={(e) => setGeneratedListing({
                  ...generatedListing,
                  backendTerms: e.target.value
                })}
                rows={2}
              />
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button onClick={saveListing} className="flex items-center space-x-2">
                <Save className="h-4 w-4" />
                <span>Save Listing</span>
              </Button>
              <Button onClick={exportListing} variant="outline" className="flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export CSV</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
