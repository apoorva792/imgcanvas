
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import ValidationScorecard from './ValidationScorecard';

interface ListingComparisonProps {
  originalTitle: string;
  originalBullets: string[];
  originalDescription: string;
  originalImage: string;
  improvedTitle: string;
  improvedBullets: string[];
  improvedDescription: string;
  improvedImage: string;
}

const ListingComparison: React.FC<ListingComparisonProps> = ({
  originalTitle,
  originalBullets,
  originalDescription,
  originalImage,
  improvedTitle,
  improvedBullets,
  improvedDescription,
  improvedImage
}) => {
  const [showDiffs, setShowDiffs] = useState(true);

  const renderDiffText = (original: string, improved: string) => {
    if (!showDiffs || original === improved) {
      return <span>{improved}</span>;
    }
    
    return (
      <span>
        <span className="line-through text-red-500 opacity-70">{original}</span>
        <span className="ml-2 bg-green-100 text-green-800 px-1 rounded">{improved}</span>
      </span>
    );
  };

  const getImprovements = () => {
    const improvements = [];
    if (originalTitle !== improvedTitle) improvements.push('Title Rewritten');
    if (improvedBullets.length > originalBullets.length) improvements.push(`${improvedBullets.length - originalBullets.length} Bullet Points Added`);
    if (improvedDescription.length > originalDescription.length) improvements.push('Description Enhanced');
    return improvements;
  };

  return (
    <div className="space-y-6">
      {/* Toggle Controls */}
      <div className="flex justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowDiffs(!showDiffs)}
          className="flex items-center gap-2"
        >
          {showDiffs ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showDiffs ? 'Hide Changes' : 'Show Changes'}
        </Button>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Original Listing */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold text-foreground">Before</h2>
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Original</Badge>
          </div>
          
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-col gap-4">
                <img
                  src={originalImage}
                  alt="Original"
                  className="w-full h-48 object-contain rounded border bg-muted"
                />
                <div>
                  <h3 className="font-semibold text-lg mb-3">{originalTitle}</h3>
                  {originalBullets.length > 0 && (
                    <ul className="space-y-2">
                      {originalBullets.map((bullet, i) => (
                        <li key={i} className="flex items-start text-sm">
                          <span className="w-1 h-1 bg-foreground rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className="text-muted-foreground">{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {originalDescription && (
                <div className="text-sm text-muted-foreground pt-4 border-t">
                  {originalDescription}
                </div>
              )}
            </CardContent>
          </Card>
          
          <ValidationScorecard
            title={originalTitle}
            bulletPoints={originalBullets}
            description={originalDescription}
            imageUrl={originalImage}
          />
        </div>

        {/* Improved Listing */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold text-foreground">After</h2>
            <Badge className="bg-green-100 text-green-800 border-green-200">AI Enhanced</Badge>
          </div>
          
          <Card className="border-green-200">
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-col gap-4">
                <img
                  src={improvedImage}
                  alt="Improved"
                  className="w-full h-48 object-contain rounded border bg-muted"
                />
                <div>
                  <h3 className="font-semibold text-lg mb-3">
                    {showDiffs && originalTitle !== improvedTitle ? 
                      renderDiffText(originalTitle, improvedTitle) : 
                      improvedTitle
                    }
                  </h3>
                  {improvedBullets.length > 0 && (
                    <ul className="space-y-2">
                      {improvedBullets.map((bullet, i) => (
                        <li key={i} className="flex items-start text-sm">
                          <span className="w-1 h-1 bg-foreground rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className={i >= originalBullets.length && showDiffs ? 'bg-green-100 text-green-800 px-1 rounded' : 'text-muted-foreground'}>
                            {bullet}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {improvedDescription && (
                <div className="text-sm text-muted-foreground pt-4 border-t">
                  {showDiffs && originalDescription !== improvedDescription ? 
                    renderDiffText(originalDescription, improvedDescription) : 
                    improvedDescription
                  }
                </div>
              )}
            </CardContent>
          </Card>
          
          <ValidationScorecard
            title={improvedTitle}
            bulletPoints={improvedBullets}
            description={improvedDescription}
            imageUrl={improvedImage}
            isImproved
          />
        </div>
      </div>

      {/* Summary of Improvements */}
      {getImprovements().length > 0 && (
        <Card className="bg-muted/50 border-green-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span>What Changed</span>
              <ArrowRight className="w-5 h-5 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {getImprovements().map((improvement, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className="text-sm font-medium">{improvement}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ListingComparison;
