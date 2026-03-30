import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory store for NFTs (in production, use a real database)
export interface NFTItem {
  id: string;
  tokenId: string;
  name: string;
  description: string;
  image: string;
  collection: string;
  creator: string;
  owner: string;
  price: string;
  currency: string;
  isListed: boolean;
  attributes?: Array<{ trait_type: string; value: string }>;
  createdAt: string;
  likes: number;
}

// Mock database of NFTs
export const nftDatabase: NFTItem[] = [
  {
    id: '1',
    tokenId: '1',
    name: 'Right Messages and Memes',
    description: 'PROTOCOL_LATENCY_TEST // Sovereign digital asset representing high-fidelity messaging nodes in the Cyber Horizons sprawl.',
    image: '/img/05f0e06510f11c79ad29784f7aae876b.jpg',
    collection: 'Cyber Horizons',
    creator: '0x742d35Cc6634C0292921Ef6bA07C5b6C4B5BC0e7',
    owner: '0x742d35Cc6634C0292921Ef6bA07C5b6C4B5BC0e7',
    price: '1.90',
    currency: 'ETH',
    isListed: true,
    attributes: [
      { trait_type: 'NODE_TYPE', value: 'COMM_RELAY' },
      { trait_type: 'ENCRYPTION', value: 'QUANTUM_RS' },
      { trait_type: 'TIER', value: 'GENESIS' },
    ],
    createdAt: '2024-03-15T10:30:00Z',
    likes: 24,
  },
  {
    id: '2',
    tokenId: '2',
    name: 'Brick-and-Mortar Travails',
    description: 'STRUCTURAL_INTEGRITY_CHECK // An architectural marvel captured via high-resolution neural mapping.',
    image: '/img/1881fbb0c8d30837ce128c94cc45dc90.jpg',
    collection: 'Neo Tokyo',
    creator: '0x8ba1f109551bD432803012645Hac136c82C3e7C',
    owner: '0x742d35Cc6634C0292921Ef6bA07C5b6C4B5BC0e7',
    price: '0.45',
    currency: 'ETH',
    isListed: true,
    attributes: [
      { trait_type: 'ARCH_TYPE', value: 'MODERNIST' },
      { trait_type: 'DENSITY', value: 'HIGH_RES' },
      { trait_type: 'TIER', value: 'EXEC' },
    ],
    createdAt: '2024-03-14T14:20:00Z',
    likes: 18,
  },
  {
    id: '3',
    tokenId: '3',
    name: 'Free Way to Back Up',
    description: 'DATA_REDUNDANCY_V1 // Decentralized storage node mapping utilizing multi-vector color arrays.',
    image: '/img/20a9f83a6dcc2ce348bca83656d2c454.jpg',
    collection: 'Abstract Realms',
    creator: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    owner: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    price: '0.53',
    currency: 'ETH',
    isListed: false,
    attributes: [
      { trait_type: 'STORAGE_CLASS', value: 'COLD_STORAGE' },
      { trait_type: 'VECTOR', value: 'MULTI_ARRAY' },
      { trait_type: 'TIER', value: 'CORE' },
    ],
    createdAt: '2024-03-13T09:15:00Z',
    likes: 20,
  },
  {
    id: '4',
    tokenId: '4',
    name: 'Patturb and Waymo',
    description: 'KINETIC_FLOW_ANALYSIS // High-velocity traversal node mapping within the neon-saturated metro zones.',
    image: '/img/3d5c4baa6c7ed6ff027b742f0305f033.jpg',
    collection: 'Cyber Horizons',
    creator: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    owner: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    price: '2.43',
    currency: 'ETH',
    isListed: true,
    attributes: [
      { trait_type: 'VELOCITY', value: 'MACH_0.8' },
      { trait_type: 'OPTICS', value: 'NEON_SCAN' },
      { trait_type: 'TIER', value: 'GENESIS' },
    ],
    createdAt: '2024-03-12T16:45:00Z',
    likes: 31,
  },
  {
    id: '5',
    tokenId: '5',
    name: 'Mechanical Spirits',
    description: 'AUTOMATED_CONSCIOUSNESS // Autonomous system architecture visualization.',
    image: '/img/631def4e88aee2e711ae6a3547d320c0.jpg',
    collection: 'Digital Nomad',
    creator: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    owner: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    price: '0.85',
    currency: 'ETH',
    isListed: true,
    attributes: [
      { trait_type: 'SYSTEM_TYPE', value: 'AUTONOMOUS' },
      { trait_type: 'AI_LEVEL', value: 'ADVANCED' },
      { trait_type: 'TIER', value: 'PROT_LEVEL' },
    ],
    createdAt: '2024-03-11T11:30:00Z',
    likes: 42,
  },
  {
    id: '6',
    tokenId: '6',
    name: 'Digital Nomad Genesis',
    description: 'NOMADIC_PROTOCOL_V0 // First iteration of the wandering data clusters.',
    image: '/img/06cbebb51d19f85d59643caf530d1df6.jpg',
    collection: 'Digital Nomad',
    creator: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    owner: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    price: '1.20',
    currency: 'ETH',
    isListed: true,
    attributes: [
      { trait_type: 'NOMAD_TYPE', value: 'DATA_CLUSTER' },
      { trait_type: 'MOBILITY', value: 'UNRESTRICTED' },
      { trait_type: 'TIER', value: 'GENESIS' },
    ],
    createdAt: '2024-03-10T08:00:00Z',
    likes: 28,
  },
];

// Helper function to add new NFT
export function addNFT(nft: Omit<NFTItem, 'id' | 'createdAt' | 'likes'>): NFTItem {
  const newNFT: NFTItem = {
    ...nft,
    id: (nftDatabase.length + 1).toString(),
    createdAt: new Date().toISOString(),
    likes: 0,
  };
  nftDatabase.push(newNFT);
  return newNFT;
}

// Helper function to update NFT
export function updateNFT(id: string, updates: Partial<NFTItem>): NFTItem | null {
  const index = nftDatabase.findIndex(nft => nft.id === id);
  if (index === -1) return null;
  
  nftDatabase[index] = { ...nftDatabase[index], ...updates };
  return nftDatabase[index];
}

// Helper function to search NFTs
export function searchNFTs(query: string, filters?: { 
  collection?: string; 
  minPrice?: number; 
  maxPrice?: number;
  isListed?: boolean;
}): NFTItem[] {
  let results = nftDatabase;
  
  if (query) {
    const lowerQuery = query.toLowerCase();
    results = results.filter(nft => 
      nft.name.toLowerCase().includes(lowerQuery) ||
      nft.description.toLowerCase().includes(lowerQuery) ||
      nft.collection.toLowerCase().includes(lowerQuery)
    );
  }
  
  if (filters?.collection) {
    results = results.filter(nft => nft.collection === filters.collection);
  }
  
  if (filters?.minPrice !== undefined) {
    results = results.filter(nft => parseFloat(nft.price) >= filters.minPrice!);
  }
  
  if (filters?.maxPrice !== undefined) {
    results = results.filter(nft => parseFloat(nft.price) <= filters.maxPrice!);
  }
  
  if (filters?.isListed !== undefined) {
    results = results.filter(nft => nft.isListed === filters.isListed);
  }
  
  return results;
}

// Helper function to get NFTs by owner
export function getNFTsByOwner(ownerAddress: string): NFTItem[] {
  return nftDatabase.filter(nft => 
    nft.owner.toLowerCase() === ownerAddress.toLowerCase()
  );
}

// Helper function to get NFTs by creator
export function getNFTsByCreator(creatorAddress: string): NFTItem[] {
  return nftDatabase.filter(nft => 
    nft.creator.toLowerCase() === creatorAddress.toLowerCase()
  );
}

// GET handler - Search and list NFTs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const collection = searchParams.get('collection') || undefined;
    const owner = searchParams.get('owner') || undefined;
    const creator = searchParams.get('creator') || undefined;
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined;
    const isListed = searchParams.get('isListed') === 'true' ? true : 
                      searchParams.get('isListed') === 'false' ? false : undefined;
    
    let results = nftDatabase;
    
    // Apply search query
    if (query) {
      results = searchNFTs(query);
    }
    
    // Apply collection filter
    if (collection) {
      results = results.filter(nft => nft.collection === collection);
    }
    
    // Apply owner filter
    if (owner) {
      results = getNFTsByOwner(owner);
    }
    
    // Apply creator filter
    if (creator) {
      results = getNFTsByCreator(creator);
    }
    
    // Apply price filters
    if (minPrice !== undefined) {
      results = results.filter(nft => parseFloat(nft.price) >= minPrice);
    }
    if (maxPrice !== undefined) {
      results = results.filter(nft => parseFloat(nft.price) <= maxPrice);
    }
    
    // Apply listing status filter
    if (isListed !== undefined) {
      results = results.filter(nft => nft.isListed === isListed);
    }
    
    return NextResponse.json({ 
      success: true, 
      data: results,
      count: results.length 
    });
  } catch (error) {
    console.error('Error fetching NFTs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch NFTs' },
      { status: 500 }
    );
  }
}

// POST handler - Create new NFT
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      tokenId, 
      name, 
      description, 
      image, 
      collection, 
      creator, 
      owner, 
      price, 
      currency = 'ETH',
      isListed = false,
      attributes 
    } = body;
    
    if (!name || !image || !creator || !owner) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const newNFT = addNFT({
      tokenId: tokenId || (nftDatabase.length + 1).toString(),
      name,
      description: description || '',
      image,
      collection: collection || 'Uncategorized',
      creator,
      owner,
      price: price || '0',
      currency,
      isListed,
      attributes: attributes || [],
    });
    
    return NextResponse.json({ 
      success: true, 
      data: newNFT 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating NFT:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create NFT' },
      { status: 500 }
    );
  }
}

// PATCH handler - Update NFT (e.g., price, listing status, owner)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'NFT ID required' },
        { status: 400 }
      );
    }
    
    const updatedNFT = updateNFT(id, updates);
    
    if (!updatedNFT) {
      return NextResponse.json(
        { success: false, error: 'NFT not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      data: updatedNFT 
    });
  } catch (error) {
    console.error('Error updating NFT:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update NFT' },
      { status: 500 }
    );
  }
}
