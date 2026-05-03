export type Role = 'citizen' | 'admin' | null;

export interface Issue {
  id: string;
  title: string;
  summary: string;
  category: 'sanitation' | 'roads' | 'water' | 'electricity' | 'other';
  status: 'pending' | 'assigned' | 'resolved' | 'critical';
  location: string;
  latitude?: number;
  longitude?: number;
  timestamp: string;
  authorId: string;
  authorName: string;
  image?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  age?: number;
  gender?: string;
  department?: string;
  jobId?: string;
  createdAt?: any;
}
