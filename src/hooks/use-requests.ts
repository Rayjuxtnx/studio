
'use client';

import * as React from 'react';
import type { PublicRequest } from '@/lib/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';

type RequestsState = {
  requests: PublicRequest[];
  addRequest: (request: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'> & { attachments?: File[] }) => Promise<void>;
};

const RequestsContext = React.createContext<RequestsState | undefined>(undefined);

export const RequestsProvider = ({ children }: { children: React.ReactNode }) => {
  const [requests, setRequests] = React.useState<PublicRequest[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchRequests = React.useCallback(() => {
    try {
      const storedRequests = localStorage.getItem('requests');
      if (storedRequests) {
        setRequests(JSON.parse(storedRequests));
      }
    } catch (e) {
      console.error("Failed to load requests from localStorage", e);
    }
  }, []);

  React.useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const addRequest = async (requestData: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'> & { attachments?: File[] }) => {
    if (!user) {
        toast({ title: 'Please log in', description: 'You must be logged in to post a request.', variant: 'destructive'});
        return;
    }

    try {
        const currentRequests: PublicRequest[] = JSON.parse(localStorage.getItem('requests') || '[]');
        const newRequest: PublicRequest = {
            id: `req_${Date.now()}`,
            createdAt: new Date().toISOString(),
            requester: {
                id: user.id,
                name: user.name,
                image: user.image
            },
            title: requestData.title,
            description: requestData.description,
            category: requestData.category,
            location: requestData.location,
            budget: requestData.budget,
            timeline: requestData.timeline,
            attachments: requestData.attachments ? requestData.attachments.map(file => ({ name: file.name })) : [],
        };
        const updatedRequests = [newRequest, ...currentRequests];
        localStorage.setItem('requests', JSON.stringify(updatedRequests));
        setRequests(updatedRequests);
    } catch (e) {
        console.error("Failed to add request to localStorage", e);
    }
  };
  
  const value = { requests, addRequest };

  return React.createElement(
    RequestsContext.Provider,
    { value },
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
