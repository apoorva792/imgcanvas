
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrackedButton } from './ButtonTracker';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ScrapedListingViewProps {
  title: string;
  bullet_points: string[];
  description: string;
  image_url: string;
  onEnrich?: () => void;
  onSave?: () => void;
  onDownload?: () => void;
}

const ScrapedListingView: React.FC<ScrapedListingViewProps> = ({
  title,
  bullet_points,
  description,
  image_url,
  onEnrich,
  onSave,
  onDownload,
}) => {
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = '/placeholder.svg';
  };
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Product Listing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Product Image and Title */}
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0 w-full md:w-80">
            <img
              src={image_url}
              alt={title}
              onError={handleImgError}
              className="w-full h-80 object-contain rounded border bg-muted"
            />
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-2xl font-semibold text-foreground leading-tight mb-4">
                {title}
              </h2>

              {bullet_points && bullet_points.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium text-foreground">Key Features</h3>
                  <ul className="space-y-2">
                    {bullet_points.map((bp, i) => (
                      <li key={i} className="flex items-start text-sm">
                        <span className="w-1 h-1 bg-foreground rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-muted-foreground">{bp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {description && (
          <div className="space-y-2 border-t pt-6">
            <h3 className="font-medium text-foreground">Product Description</h3>
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {description}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t">
          {onEnrich && (
            user ? (
              <TrackedButton
                trackingName="enhance_listing_click"
                trackingContext={{
                  section: 'ScrapedListingView'
                }}
                onClick={onEnrich}
                size="lg"
                className="flex-1 min-w-48"
              >
                Enhance Listing
              </TrackedButton>
            ) : (
              <Button
                size="lg"
                className="flex-1 min-w-48"
                onClick={() => navigate('/login')} // or open signup dialog
              >
                Signup to Enhance
              </Button>
            )
          )}
          {onSave && (
            <Button onClick={onSave} size="lg" variant="secondary" className="flex-1 min-w-36">
              Save
            </Button>
          )}
          {onDownload && (
            <Button onClick={onDownload} size="lg" variant="outline" className="flex-1 min-w-36">
              Download
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ScrapedListingView;
