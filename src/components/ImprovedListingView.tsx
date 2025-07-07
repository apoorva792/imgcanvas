import React, { useState } from 'react';
import ListingActions from './ListingActions';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';

interface ImprovedListingViewProps {
  enrichedTitle: string;
  enrichedBullets: string[];
  enrichedDescription: string;
  enrichedImage: string;
  onSave: (images: string[]) => void;
  onDownload: () => void;
  onGenerateImages: () => void;
  showCarousel: boolean;
  generatedImages?: string[];
}

const MOCK_IMAGES = [
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
  'https://images.unsplash.com/photo-1519125323398-675f0ddb6308',
  'https://images.unsplash.com/photo-1465101046530-73398c7f28ca',
];

const ImprovedListingView: React.FC<ImprovedListingViewProps> = ({
  enrichedTitle,
  enrichedBullets,
  enrichedDescription,
  enrichedImage,
  onSave,
  onDownload,
  onGenerateImages,
  showCarousel,
  generatedImages,
}) => {
  // Use mock images if generatedImages not provided
  const images = showCarousel ? (generatedImages && generatedImages.length > 0 ? generatedImages : MOCK_IMAGES) : [enrichedImage];

  return (
    <div className="border rounded-xl bg-white p-8 flex flex-col gap-8 w-full relative">
      {/* Badge */}
      <span className="absolute top-6 left-6 px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold border-l-4 border-l-purple-500 shadow-sm">
        Improved Listing
      </span>
      {/* Top: Image(s) | Title + Bullets */}
      <div className="flex flex-col md:flex-row gap-8 w-full">
        {/* Image or Carousel left */}
        <div className="flex-shrink-0 flex justify-center items-center w-full md:w-[320px]">
          {showCarousel ? (
            <Carousel className="w-[260px] h-[260px]">
              <CarouselContent>
                {images.map((img, idx) => (
                  <CarouselItem key={idx} className="flex justify-center items-center">
                    <img
                      src={img}
                      alt={`Generated ${idx + 1}`}
                      className="w-[260px] h-[260px] object-contain rounded border bg-gray-50"
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          ) : (
            <img
              src={enrichedImage}
              alt={enrichedTitle}
              className="w-[260px] h-[260px] object-contain rounded border bg-gray-50"
            />
          )}
        </div>
        {/* Title + Bullets right */}
        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-3xl font-extrabold mb-4 leading-tight">{enrichedTitle}</h2>
          <ul className="space-y-2">
            {enrichedBullets.map((bp, i) => (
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
        {enrichedDescription}
      </div>
      {/* Action buttons centered */}
      <ListingActions
        onSave={() => onSave(images)}
        onDownload={onDownload}
        onGenerateImages={onGenerateImages}
        showGenerateImageButton={!showCarousel}
      />
    </div>
  );
};

export default ImprovedListingView; 