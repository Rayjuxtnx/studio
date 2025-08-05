
'use client';

import * as React from 'react';
import type { PublicRequest } from '@/lib/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';

type RequestsState = {
  requests: PublicRequest[];
  addRequest: (request: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => Promise<void>;
};

const RequestsContext = React.createContext<RequestsState | undefined>(undefined);

export const RequestsProvider = ({ children }: { children: React.ReactNode }) => {
  const [requests, setRequests] = React.useState<PublicRequest[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchRequests = React.useCallback(async () => {
      // No-op for frontend-only mode
    }, []);

  React.useEffect(() => {
    // No-op for frontend-only mode
  }, []);

  const addRequest = async (requestData: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => {
    if (!user) {
        toast({ title: 'Please log in', description: 'This is a demo. Login functionality is not implemented.', variant: 'destructive'});
        return;
    }
    // No-op for frontend-only mode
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
