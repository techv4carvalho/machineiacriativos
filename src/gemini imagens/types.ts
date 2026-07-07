export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  aspectRatio: string;
  createdAt: Date;
}

export interface GenerationParams {
  prompt: string;
  aspectRatio: AspectRatio;
  style?: string;
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "16:9" | "9:16";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
}

// Mock service types
export interface BrandProfile {
  id: string;
  name: string;
}