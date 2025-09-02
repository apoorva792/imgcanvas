import { API_CONFIG } from '@/config';
import { toast } from '@/hooks/use-toast';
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
  // console.log('getAuthHeaders:', headers);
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

    // console.log('Making request to:', input);
    let response = await fetch(input, requestInit);
    clearTimeout(timeoutId);

    // console.log('Response status:', response.status);

    if (response.status === 401 && retry) {
      console.log('Token expired, but refresh token endpoint not available. Please log in again.');
      sessionStorage.clear();
      throw new Error('Session expired. Please log in again.');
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

// Category API service
export const categoryApi = {
  // Upload CSV file for category lookup
  uploadCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = sessionStorage.getItem('access_token');
    if (!token) {
      throw new Error('No access token found. Please log in again.');
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
    };

    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/upload-csv`, {
      method: 'POST',
      headers,
      body: formData,
    });

    return handleResponse(response);
  },

  // Get CSV sources for category lookup
  getCsvSources: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/csv-sources`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Get all category listings
  getAllListings: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/listings`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Get file status
  getFileStatus: async (filename: string, fileId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/file-status/${fileId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Download CSV by filename and fileId
  downloadCsvById: async (filename: string, fileId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/download/${fileId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.blob();
  },

  // Download all category CSV
  downloadAllCsv: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/download-all`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.blob();
  },

  // Delete category listing
  deleteListing: async (fileId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/delete/${fileId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Get listings by filename
  getListingsByFilename: async (filename: string, fileId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/listings/${fileId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Add single category listing
  addSingleListing: async (data: any) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/single-listing`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleResponse(response);
  },

  // Update category listing
  updateListing: async (listingId: string, data: any) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/update/${listingId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleResponse(response);
  },

  // Get category listing by ID
  getListingById: async (listingId: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/listing/${listingId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Get manual category listings
  getManualListings: async () => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/category/manual-listings`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },
};

// Listings API service
export const listingsApi = {
  // Upload CSV file
  uploadCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = sessionStorage.getItem('access_token');
    console.log('Upload CSV - Token exists:', !!token);
    console.log('Upload CSV - API URL:', `http://127.0.0.1:8000/listings/upload-csv`);
    console.log('Upload CSV - Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
    console.log('Upload CSV - File name:', file.name);
    console.log('Upload CSV - File size:', file.size);

    if (!token) {
      throw new Error('No access token found. Please log in again.');
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      // Don't set Content-Type for FormData - browser will set it automatically with boundary
    };

    console.log('Upload CSV - Request headers:', headers);

    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/upload-csv`, {
      method: 'POST',
      headers,
      body: formData,
    });

    return handleResponse(response);
  },
  uploadHsnCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = sessionStorage.getItem('access_token');
    console.log('Upload HSN CSV - Token exists:', !!token);
    console.log('Upload HSN CSV - API URL:', `${API_CONFIG.BASE_URL}/hsn/upload-csv`);
    console.log('Upload HSN CSV - Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
    console.log('Upload HSN CSV - File name:', file.name);
    console.log('Upload HSN CSV - File size:', file.size);

    if (!token) {
      throw new Error('No access token found. Please log in again.');
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      // Don’t set Content-Type here, browser handles it with FormData boundary
    };

    console.log('Upload HSN CSV - Request headers:', headers);

    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/hsn/upload-csv`, {
      method: 'POST',
      headers,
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

  getCsvSourceCount: async (csvSource: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/csv-source-count?csvSource=${csvSource}`, {
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  enhanceMultipleListings: async (listingIds: []) => {
    const response = await fetchWithAuthRetry(`http://127.0.0.1:8000/listings/multiple-listings`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(listingIds),
    });
    toast({
      title: "Selected products are enhanced",
      description: "The selected products are enhanced successfully",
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
  getAllListings: async (page: number) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/get_listings?page=${page}`, {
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

  deleteListingProductImage: async (listingId: string, imageIndex: number) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/delete-image?_id=${listingId}&index_to_del=${imageIndex}`, {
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
  getListingsByFilename: async (filename: string, fileId: string, page: number) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/by-filename?filename=${encodeURIComponent(filename)}&file_id=${encodeURIComponent(fileId)}&page=${page}`, {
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

  addSingleGuestListing: async (listingData: any) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/generate-listing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(listingData),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const enrichedData = await response.json();
    enrichedData.images = [enrichedData.image_url];

    return enrichedData;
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

  // Generate product images for a listing
  generateProductImage: async (listingId: string, image_url: string, prompt: string) => {
    const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/generate_product_image/${listingId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ image_url, prompt }),
    });
    return handleResponse(response);
  },

  uploadProductImage: async (listingId: string, file: File) => {
      const formData = new FormData();
      formData.append("image", file); 

      // Remove Content-Type header so browser sets it automatically
      const headers = { ...getAuthHeaders() };
      delete headers['Content-Type'];

      const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/upload-product-image/${listingId}`, {
          method: "POST",
          headers,
          body: formData,
      });
      return handleResponse(response);
  },

  uploadProductImageLink: async (listingId: string, imageUrl: string) => {
      const response = await fetchWithAuthRetry(`${API_CONFIG.BASE_URL}/listings/upload-product-image-link/${listingId}`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({ image_url: imageUrl }),
      });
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

  scrapeListingForHome: async (asin: string) => {
    const scraperResponse = await fetchWithAuthRetry(
      `${API_CONFIG.BASE_URL}/scraping/single-asin?asin=${encodeURIComponent(asin)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const parsedScraperResponse = await handleResponse(scraperResponse);

    const productTitle = parsedScraperResponse.title;
    const productDescription = parsedScraperResponse.about_this_item + " " + parsedScraperResponse.features;
    const images = [parsedScraperResponse.image_url];

    return {
      "product_title": productTitle,
      "product_description": productDescription,
      "images": images
    }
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