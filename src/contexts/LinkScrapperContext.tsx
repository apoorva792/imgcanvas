import React, { createContext, useContext, useState } from 'react';
import { listingsApi } from '@/lib/api';
import { trackError } from '@/components/ButtonTracker';

interface Listing {
  id: string;
  title: string;
  bullet_points: string[];
  description: string;
  image_url: string;
  specs?: Record<string, string>;
}

interface LinkScraperContextType {
  url: string;
  setUrl: (val: string) => void;
  error: string;
  loading: boolean;
  selectedListing: Listing | null;
  showSingleView: boolean;
  setShowSingleView: (val: boolean) => void;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  handleFetch: () => Promise<void>;
}

const LinkScraperContext = createContext<LinkScraperContextType>({} as LinkScraperContextType);

export const LinkScraperProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showSingleView, setShowSingleView] = useState(false);

  function extractASIN(link: string): string | null {
    const match = link.match(/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    return match ? match[1] : null;
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('Text');
    setUrl(pasted);
    setError('');
  };

  const handleFetch = async () => {
    setError('');
    const asin = extractASIN(url);
    if (!asin) {
      setError('Could not extract ASIN from the provided URL.');
      return;
    }
    setLoading(true);
    try {
      const result = await listingsApi.scrapeListing(asin);
      const listingRes = await listingsApi.getScrapedListing(result.id);
      setSelectedListing({
        ...listingRes.data,
        bullet_points: listingRes.data.bullet_points || [],
      });
      setShowSingleView(true);
      setUrl('');
    } catch (err: any) {
      trackError(err, { location: 'handleFetch' });
      setError('Scraping failed: ' + (err.message || 'Unknown error'));
    }
    setLoading(false);
  };

  return (
    <LinkScraperContext.Provider
      value={{
        url,
        setUrl,
        error,
        loading,
        selectedListing,
        showSingleView,
        setShowSingleView,
        handlePaste,
        handleFetch
      }}
    >
      {children}
    </LinkScraperContext.Provider>
  );
};

export const useLinkScraper = () => useContext(LinkScraperContext);
