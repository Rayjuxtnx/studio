
'use client';

import * as React from 'react';
import type { PublicRequest } from '@/lib/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';

type RequestsState = {
  requests: PublicRequest[];
  addRequest: (request: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => void;
};

const RequestsContext = React.createContext<RequestsState | undefined>(undefined);

const getInitialState = (): PublicRequest[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const item = window.localStorage.getItem('requests');
    const parsed = item ? JSON.parse(item) : [];
    // Sort by most recent
    return parsed.sort((a: PublicRequest, b: PublicRequest) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.warn('Error reading requests from localStorage', error);
    return [];
  }
};

export const RequestsProvider = ({ children }: { children: React.ReactNode }) => {
  const [requests, setRequests] = React.useState<PublicRequest[]>(getInitialState);
  const { user } = useAuth();
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      // Don't store File objects in localStorage
      const serializableRequests = requests.map(({ attachments, ...rest }) => rest);
      window.localStorage.setItem('requests', JSON.stringify(serializableRequests));
    } catch (error) {
      console.warn('Error writing requests to localStorage', error);
    }
  }, [requests]);

  const addRequest = (requestData: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => {
    if (!user) {
        toast({ title: 'Please log in', description: 'You must be logged in to post a request.', variant: 'destructive'});
        return;
    }

    const newRequest: PublicRequest = {
        id: `req_${Date.now()}`,
        requester: {
            id: user.id,
            name: user.name,
            image: user.image,
        },
        ...requestData,
        createdAt: new Date().toISOString(),
    };

    setRequests((currentRequests) => [newRequest, ...currentRequests]);
  };

  return React.createElement(
    RequestsContext.Provider,
    { value: { requests, addRequest } },
    children
  );
};

export const useRequests = () => {
  const context = React.useContext(RequestsContext);
  if (context === undefined) {
    throw new Error('useRequests must be used within a RequestsProvider');
  }
  return context;
};
