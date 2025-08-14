import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
// import LinkScraper from '../pages/LinkScraper';
import LinkScraperForHome from './LinkScraperHome';

interface ScraperAtHomePageProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ScraperAtHomePage: React.FC<ScraperAtHomePageProps> = ({ open, setOpen }) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-6xl h-[90vh] overflow-y-auto p-0 bg-white">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Amazon Listing Analyzer</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <LinkScraperForHome />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ScraperAtHomePage;
