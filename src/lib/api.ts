import { API_CONFIG } from '@/config';
import { refreshToken } from '@/lib/auth';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = sessionStorage.getItem('access_token');
  if (!token) {
    throw new Error('Not authenticated. Please log in again.');
  }
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
  console.log('getAuthHeaders:', headers);
  return headers;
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
  // Create an AbortController for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

  try {
    // Add the abort signal to the request
    const requestInit = {
      ...init,
      signal: controller.signal,
    };

    let response = await fetch(input, requestInit);
    clearTimeout(timeoutId);

    if (response.status === 401 && retry) {
      try {
        await refreshToken();
        // Update Authorization header with new token
        const token = sessionStorage.getItem('access_token');
        if (requestInit && requestInit.headers) {
          (requestInit.headers as any)['Authorization'] = `Bearer ${token}`;
        }
        response = await fetch(input, requestInit);
      } catch {
        sessionStorage.clear();
        throw new Error('Session expired. Please log in again.');
      }
    }
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(`Request timed out after ${API_CONFIG.TIMEOUT / 1000} seconds`);
    }
    throw error;
  }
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
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/download-csv-filename?file_name=${encodeURIComponent(filename)}`, {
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
    const headers = getAuthHeaders();
    console.log('getListingById headers:', headers);
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/get_listings/${listingId}`, {
      headers,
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
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/ete-all`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Get listings by filename
  getListingsByFilename: async (filename: string, fileId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/by-filename?filename=${encodeURIComponent(filename)}&file_id=${encodeURIComponent(fileId)}`, {
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Add Single Listing (Manual)
  addSingleListing: async (listingData: any) => {
    const token = sessionStorage.getItem('access_token');
    if (!token) {
      throw new Error('Not authenticated. Please log in again.');
    }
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

  // Download Enriched Listings by filename and fileId
  downloadCsvById: async (filename: string, fileId: string) => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/download-csv-filename?file_name=${encodeURIComponent(filename)}&file_id=${encodeURIComponent(fileId)}`, {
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
    console.log('API: Updating listing with ID:', listingId);
    console.log('API: Update data:', updateData);
    console.log('API: Request URL:', `${API_CONFIG.BASE_URL}/listings/update-listing/${listingId}`);

    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/update-listing/${listingId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData),
    });

    console.log('API: Response status:', response.status);
    return handleResponse(response);
  },

  // Get file processing status by filename and fileId
  getFileStatus: async (filename: string, fileId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/file-status?filename=${encodeURIComponent(filename)}&file_id=${encodeURIComponent(fileId)}`, {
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

  // Generate images for a listing
  generateImages: async (image_url: string, mongo_doc_id: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/generate-images`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ image_url, mongo_doc_id }),
    });
    return handleResponse(response);
  },

  // Scrape listing by ASIN
  scrapeListing: async (asin: string) => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(
      `${API_CONFIG.BASE_URL}/listings/scrape-data?asin=${encodeURIComponent(asin)}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        // No body
      }
    );
    return handleResponse(response);
  },

  // Get a single scraped listing by scraping_id
  getScrapedListing: async (scrapingId: string) => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/scrape-data/${scrapingId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return handleResponse(response);
  },

  // Get all scraped listings (paginated)
  getAllScrapedListings: async (page: number = 1, pageSize: number = 10) => {
    const token = sessionStorage.getItem('access_token');
    if (!token) {
      throw new Error('Not authenticated. Please log in again.');
    }
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/all-scraped-data?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return handleResponse(response);
  },
};

// Reports API service

export const keyWordApi = {
  uploadCsvKeywords: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(
      `${API_CONFIG.BASE_URL}/listings/upload-csv-keywords`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to upload CSV: ${response.statusText}`);
    }

    return await response.json();
  }
}
export const reportsApi = {
  // Upload Business Report CSV
  uploadReportCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/reports/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Do NOT set Content-Type for FormData
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  // Fetch available report dates
  getAvailableReportDates: async () => {
    const token = sessionStorage.getItem('access_token');
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/reports/available-dates`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json(); // { available_dates: [...] }
  },

  // Fetch paginated report data by date
  getReportByDate: async (date: string, page: number = 1, pageSize: number = 25) => {
    const token = sessionStorage.getItem('access_token');
    const params = new URLSearchParams({
      date,
      page: String(page),
      page_size: String(pageSize),
    });
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/reports/single?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    return response.json(); // List[ReportObject]
  },

  // Compare report metrics between two dates
  compareReportMetrics: async (start_date_1: string, start_date_2: string, page: number = 1, pageSize: number = 50) => {
    const token = sessionStorage.getItem('access_token');
    const params = new URLSearchParams({
      start_date_1,
      start_date_2,
      page: String(page),
      page_size: String(pageSize),
    });
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/reports/compare/metrics?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    return response.json(); // { metrics: [...], comparison: {...} }
  },
}; 