import { API_CONFIG } from '@/config';
import { refreshToken } from '@/lib/auth';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = sessionStorage.getItem('access_token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

// Helper function to handle API responses
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Fetch wrapper that retries once on 401 by refreshing token
const fetchWithAuthRetry = async (input: RequestInfo, init?: RequestInit, retry = true): Promise<Response> => {
  let response = await fetch(input, init);
  if (response.status === 401 && retry) {
    try {
      await refreshToken();
      // Update Authorization header with new token
      const token = sessionStorage.getItem('access_token');
      if (init && init.headers) {
        (init.headers as any)['Authorization'] = `Bearer ${token}`;
      }
      response = await fetch(input, init);
    } catch {
      sessionStorage.clear();
      throw new Error('Session expired. Please log in again.');
    }
  }
  return response;
};

// Listings API service
export const listingsApi = {
  // Upload CSV file
  uploadCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/upload-csv`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type for FormData - browser will set it automatically with boundary
      },
      body: formData,
    });
    
    return handleResponse(response);
  },

  // Get uploaded CSV sources
  getCsvSources: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/listing-sources`, {
      headers: getAuthHeaders(),
    });
    
    return handleResponse(response);
  },

  // Download all enriched listings CSV
  downloadAllCsv: async () => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/download-csv`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.blob();
  },

  // Download CSV by filename
  downloadCsvByFilename: async (filename: string) => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/download-csv?file_name=${encodeURIComponent(filename)}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.blob();
  },

  // Get all listings
  getAllListings: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/get_listings`, {
      headers: getAuthHeaders(),
    });
    
    return handleResponse(response);
  },

  // Get listing by ID
  getListingById: async (listingId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/get_listings/${listingId}`, {
      headers: getAuthHeaders(),
    });
    
    return handleResponse(response);
  },

  // Delete listing by ID
  deleteListing: async (listingId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/delete_listings/${listingId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    
    return handleResponse(response);
  },

  // Delete all listings
  deleteAllListings: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/delete-all`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    
    return handleResponse(response);
  },

  // Get listings by filename
  getListingsByFilename: async (filename: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/by-filename?filename=${encodeURIComponent(filename)}`, {
      headers: getAuthHeaders(),
    });
    
    return handleResponse(response);
  },

  // Add Single Listing (Manual)
  addSingleListing: async (listingData: any) => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/listing`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(listingData),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  // Download Enriched Listings by ID
  downloadCsvById: async (listingId: string) => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/download-csv/${listingId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.blob();
  },

  // Update Listing
  updateListing: async (listingId: string, updateData: any) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/update-listing/${listingId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData),
    });
    return handleResponse(response);
  },

  // Get file processing status
  getFileStatus: async (filename: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/file-status?filename=${encodeURIComponent(filename)}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Get manual (non-file) listings
  getManualListings: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/listing_non_sources`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Delete CSV file by filename
  deleteCsvByFilename: async (filename: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/delete_files?file_name=${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
}; 