import React from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

interface ListingActionsProps {
  onSave: () => void;
  onDownload: () => void;
  onGenerateImages?: () => void;
  showGenerateImageButton?: boolean;
}

const ListingActions: React.FC<ListingActionsProps> = ({ onSave, onDownload, onGenerateImages, showGenerateImageButton }) => {
  const { toast } = useToast();

  const handleSave = () => {
    onSave();
    toast({ title: 'Listing saved!', description: 'Your improved listing has been saved successfully.' });
  };

  return (
    <div className="flex gap-4 mt-4">
      <Button variant="default" onClick={handleSave}>
        Save Listing
      </Button>
      <Button variant="outline" onClick={onDownload}>
        Download as CSV
      </Button>
      {showGenerateImageButton && onGenerateImages && (
        <Button variant="secondary" onClick={onGenerateImages}>
          Generate Image
        </Button>
      )}
    </div>
  );
};

export default ListingActions; 