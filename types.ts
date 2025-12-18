export type ImageSize = '1K' | '2K' | '4K';

export interface CampaignRequest {
  productName: string;
  objective: string;
  targetAudience: string;
  tone: string;
  imageSize: ImageSize;
}

export interface GeneratedCampaign {
  subjectLines: string[];
  emailBody: string;
  visualDescription: string; // The prompt used for the image
  imageUrl?: string; // The base64 data URI
}

export interface SavedCampaign extends GeneratedCampaign {
  id: string;
  createdAt: number;
  originalRequest: CampaignRequest;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}