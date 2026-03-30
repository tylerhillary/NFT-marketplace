import { NextRequest, NextResponse } from 'next/server';

// This route handles file uploads to IPFS via Pinata
// In production, use actual Pinata credentials

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Check file size (100MB limit)
    if (file.size > 100 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds 100MB limit' },
        { status: 400 }
      );
    }

    // In a production environment, you would:
    // 1. Upload to Pinata using their SDK
    // 2. Return the IPFS hash
    
    // For demo purposes, we'll simulate the upload
    // Generate a mock IPFS hash
    const mockIpfsHash = `Qm${Array.from({length: 44}, () => 
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]
    ).join('')}`;
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return NextResponse.json({
      success: true,
      ipfsHash: mockIpfsHash,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Upload failed' },
      { status: 500 }
    );
  }
}

// Increase payload size limit for file uploads
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '100mb',
    },
  },
};
