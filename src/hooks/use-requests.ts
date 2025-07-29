
'use client';

import * as React from 'react';
import type { PublicRequest } from '@/lib/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';
import { getRequests, addRequest as addRequestAction } from '@/app/actions/request-actions';
import { createClient } from '@/lib/supabase/client';

type RequestsState = {
  requests: PublicRequest[];
  addRequest: (request: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => Promise<void>;
};

const RequestsContext = React.createContext<RequestsState | undefined>(undefined);

export const RequestsProvider = ({ children }: { children: React.ReactNode }) => {
  const [requests, setRequests] = React.useState<PublicRequest[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  const supabase = createClient();

  const fetchRequests = React.useCallback(async () => {
      const serverRequests = await getRequests();
      setRequests(serverRequests);
    }, []);

  React.useEffect(() => {
    fetchRequests();
    
    const channel = supabase
      .channel('requests_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, (payload) => {
          console.log('Requests change received!', payload);
          fetchRequests();
      })
      .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
  }, [supabase, fetchRequests]);

  const addRequest = async (requestData: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => {
    if (!user) {
        toast({ title: 'Please log in', description: 'You must be logged in to post a request.', variant: 'destructive'});
        return;
    }

    const newRequest = await addRequestAction(requestData, user);

    if (newRequest) {
        setRequests((currentRequests) => [newRequest, ...currentRequests]);
    } else {
        toast({ title: 'Error', description: 'Could not post your request.', variant: 'destructive' });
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
