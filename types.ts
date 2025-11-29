export interface ExtractedData {
  text: string;
  error?: string;
}

export interface ImageFile {
  file: File;
  preview: string;
  base64: string;
  mimeType: string;
}
