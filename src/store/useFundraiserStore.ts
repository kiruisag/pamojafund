import { create } from 'zustand';

export interface Contribution {
  id: string;
  name: string;
  amount: number;
  message?: string;
  timestamp: string;
}

export interface Fundraiser {
  id: string;
  title: string;
  category: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  coverImage?: string;
  organizer: {
    id: string;
    name: string;
    isVerified: boolean;
  };
  isLive: boolean;
  createdAt: string;
}

interface FundraiserState {
  fundraisers: Fundraiser[];
  activeFundraiser: Fundraiser | null;
  contributions: Record<string, Contribution[]>; // fundraiserId -> contributions
  setFundraisers: (fundraisers: Fundraiser[]) => void;
  setActiveFundraiser: (fundraiser: Fundraiser) => void;
  addFundraiser: (fundraiser: Fundraiser) => void;
  addContribution: (fundraiserId: string, contribution: Contribution) => void;
  updateFundraiserAmount: (fundraiserId: string, amount: number) => void;
}

// Mock initial data
const mockFundraisers: Fundraiser[] = [
  {
    id: 'f-1',
    title: 'Medical Fund for Baby Kamau',
    category: 'Medical',
    description: 'Baby Kamau needs urgent heart surgery in India. Let us stand with his family.',
    targetAmount: 2000000,
    currentAmount: 850000,
    organizer: { id: 'u-1', name: 'James Kamau', isVerified: true },
    isLive: false,
    coverImage: 'https://images.unsplash.com/photo-1538356111053-748a48e1acb8?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'f-2',
    title: 'Rebuilding St. Jude Academy',
    category: 'Education',
    description: 'A fire destroyed our library. We are raising funds to rebuild and buy new books for our students.',
    targetAmount: 500000,
    currentAmount: 450000,
    organizer: { id: 'u-2', name: 'St. Jude Alumni', isVerified: true },
    isLive: true,
    coverImage: 'https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString()
  }
];

export const useFundraiserStore = create<FundraiserState>((set) => ({
  fundraisers: mockFundraisers,
  activeFundraiser: null,
  contributions: {
    'f-1': [
      { id: 'c-1', name: 'Anonymous', amount: 5000, message: 'Quick recovery baby Kamau', timestamp: new Date().toISOString() },
      { id: 'c-2', name: 'Aisha M.', amount: 1000, timestamp: new Date(Date.now() - 3600000).toISOString() },
    ],
    'f-2': [
      { id: 'c-3', name: 'John Doe', amount: 20000, message: 'For the kids', timestamp: new Date().toISOString() },
    ]
  },
  setFundraisers: (fundraisers) => set({ fundraisers }),
  setActiveFundraiser: (activeFundraiser) => set({ activeFundraiser }),
  addFundraiser: (fundraiser) => set((state) => ({ fundraisers: [fundraiser, ...state.fundraisers] })),
  addContribution: (fundraiserId, contribution) => set((state) => ({
    contributions: {
      ...state.contributions,
      [fundraiserId]: [contribution, ...(state.contributions[fundraiserId] || [])]
    }
  })),
  updateFundraiserAmount: (id, amount) => set((state) => ({
    fundraisers: state.fundraisers.map(f => f.id === id ? { ...f, currentAmount: f.currentAmount + amount } : f),
    activeFundraiser: state.activeFundraiser?.id === id 
      ? { ...state.activeFundraiser, currentAmount: state.activeFundraiser.currentAmount + amount } 
      : state.activeFundraiser
  }))
}));
