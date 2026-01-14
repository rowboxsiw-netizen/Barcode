
export interface ProductInfo {
  barcode: string;
  product_name: string;
  brand: string;
  category: string;
  suggested_price_min: string | number | null;
  suggested_price_max: string | number | null;
  user_price?: string | number | null;
  image_url?: string;
  description?: string;
}

export interface SearchResult {
  title: string;
  uri: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ScanHistoryItem extends ProductInfo {
  timestamp: number;
  description?: string;
}
