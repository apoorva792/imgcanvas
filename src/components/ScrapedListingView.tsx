import React from 'react';
import { Button } from '@/components/ui/button';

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
  // Fallback image handler
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = '/public/placeholder.svg';
  };
  return (
    <div className="border rounded-xl bg-white p-8 flex flex-col gap-8 w-full">
      {/* Top: Image | Title + Bullets */}
      <div className="flex flex-col md:flex-row gap-8 w-full">
        {/* Image left */}
        <div className="flex-shrink-0 flex justify-center items-center w-full md:w-[320px]">
          <img
            src={image_url}
            alt={title}
            onError={handleImgError}
            className="w-[260px] h-[260px] object-contain rounded border bg-gray-50"
          />
        </div>
        {/* Title + Bullets right */}
        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-3xl font-extrabold mb-4 leading-tight">{title}</h2>
          <ul className="space-y-2">
            {bullet_points && bullet_points.map((bp, i) => (
              <li key={i} className="flex items-start text-lg">
                <span className="mr-2 text-xl">&bull;</span>
                <span>{bp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* Description full width below */}
      <div className="text-gray-700 text-lg leading-relaxed border-t pt-6">
        {description}
      </div>
      {/* Action buttons centered */}
      <div className="flex flex-col md:flex-row gap-4 justify-center items-center mt-2">
        {onEnrich && (
          <Button onClick={onEnrich} size="lg" className="w-48">
            Enrich Listing
          </Button>
        )}
        {onSave && (
          <Button onClick={onSave} size="lg" variant="secondary" className="w-36">
            Save
          </Button>
        )}
        {onDownload && (
          <Button onClick={onDownload} size="lg" variant="outline" className="w-36">
            Download
          </Button>
        )}
      </div>
    </div>
  );
};

export default ScrapedListingView; 