import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { listingsApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Listing {
  _id: string;
  product_title: string;
  product_description: string;
  bullet_points: string[];
  backend_search_terms: string;
  keywords_list: string[];
  processing?: boolean;
}

const ListingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    listingsApi.getListingById(id)
      .then((data) => {
        const enriched = Array.isArray(data) ? data[0] : data;
        setListing(enriched);
        setError(null);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch listing');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!listing) return <div className="p-8 text-center">Listing not found.</div>;

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>{listing.product_title || 'Untitled Product'}</CardTitle>
          <CardDescription>View all details for this enriched listing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <strong>Description:</strong>
            <div className="mt-1 p-2 bg-gray-50 rounded">{listing.product_description}</div>
          </div>
          <div>
            <strong>Bullet Points:</strong>
            <ul className="list-disc ml-6 mt-1">
              {listing.bullet_points && listing.bullet_points.length > 0 ? (
                listing.bullet_points.map((bp, idx) => (
                  <li key={idx}>{bp}</li>
                ))
              ) : (
                <li>No bullet points</li>
              )}
            </ul>
          </div>
          <div>
            <strong>Backend Search Terms:</strong>
            <div className="mt-1 p-2 bg-gray-50 rounded">{listing.backend_search_terms || 'None'}</div>
          </div>
          <div>
            <strong>Keywords:</strong>
            <div className="flex flex-wrap gap-2 mt-2">
              {listing.keywords_list && listing.keywords_list.length > 0 ? (
                listing.keywords_list.map((kw) => (
                  <Badge key={kw}>{kw}</Badge>
                ))
              ) : (
                <span>No keywords</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ListingDetails; 