export interface HSNRow {
  _id: string;
  file_id: string;
  filename: string;
  title: string;
  hsn_code: string;
  hsn_description: string;
  browse_node_id: string;
  browse_node_parent: string;
  browse_node_match: string;
  processing: boolean;
  createdAt: string;
}

export interface HSNSource {
  filename: string;
  file_id: string;
  created_at: string;
  processing: boolean;
}

export interface HSNUploadResponse {
  message: string;
  file_id: string;
  inserted_rows: number;
  queued_ok: number;
  queued_failed: number;
}

export interface HSNListResponse {
  items: HSNRow[];
  page: number;
  page_size: number;
  total: number;
  has_next: boolean;
}

export interface HSNSourcesResponse {
  sources: HSNSource[];
  page: number;
  page_size: number;
  total: number;
  has_next: boolean;
} 