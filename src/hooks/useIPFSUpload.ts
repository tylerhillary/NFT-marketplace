'use client';

import { useState, useCallback } from 'react';

interface UploadProgress {
  status: 'idle' | 'uploading' | 'success' | 'error';
  progress: number;
  url: string | null;
  error: string | null;
}

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  attributes?: Array<{
    trait_type: string;
    value: string;
  }>;
}

export const useIPFSUpload = () => {
  const [uploadState, setUploadState] = useState<UploadProgress>({
    status: 'idle',
    progress: 0,
    url: null,
    error: null,
  });

  const uploadFileToIPFS = useCallback(async (file: File): Promise<string | null> => {
    try {
      setUploadState({ status: 'uploading', progress: 0, url: null, error: null });

      // Create form data for the file
      const formData = new FormData();
      formData.append('file', file);

      // Upload to Pinata via API route
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      
      setUploadState({
        status: 'success',
        progress: 100,
        url: data.ipfsUrl,
        error: null,
      });

      return data.ipfsUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setUploadState({
        status: 'error',
        progress: 0,
        url: null,
        error: errorMessage,
      });
      return null;
    }
  }, []);

  const uploadMetadataToIPFS = useCallback(async (metadata: NFTMetadata): Promise<string | null> => {
    try {
      setUploadState({ status: 'uploading', progress: 0, url: null, error: null });

      const response = await fetch('/api/upload-metadata', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metadata),
      });

      if (!response.ok) {
        throw new Error('Metadata upload failed');
      }

      const data = await response.json();
      
      setUploadState({
        status: 'success',
        progress: 100,
        url: data.ipfsUrl,
        error: null,
      });

      return data.ipfsUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Metadata upload failed';
      setUploadState({
        status: 'error',
        progress: 0,
        url: null,
        error: errorMessage,
      });
      return null;
    }
  }, []);

  const resetUpload = useCallback(() => {
    setUploadState({
      status: 'idle',
      progress: 0,
      url: null,
      error: null,
    });
  }, []);

  return {
    uploadFileToIPFS,
    uploadMetadataToIPFS,
    uploadState,
    resetUpload,
  };
};
