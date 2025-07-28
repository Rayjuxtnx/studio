
'use client';

import * as React from 'react';
import type { PublicRequest } from '@/lib/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';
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

  React.useEffect(() => {
    const fetchRequests = async () => {
        const { data, error } = await supabase
            .from('requests')
            .select('*')
            .order('createdAt', { ascending: false });
        if(data) {
            setRequests(data as PublicRequest[]);
        }
        if (error) {
            console.error("Error fetching requests:", error);
        }
    };
    fetchRequests();
  }, [supabase]);

  const addRequest = async (requestData: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>) => {
    if (!user) {
        toast({ title: 'Please log in', description: 'You must be logged in to post a request.', variant: 'destructive'});
        return;
    }

    const newRequest: Omit<PublicRequest, 'id'> = {
        requester: {
            id: user.id,
            name: user.name,
            image: user.image,
        },
        ...requestData,
        createdAt: new Date().toISOString(),
    };

    const { data, error } = await supabase
        .from('requests')
        .insert([newRequest])
        .select();
    
    if (data) {
        setRequests((currentRequests) => [data[0] as PublicRequest, ...currentRequests]);
    }
    if(error){
        console.error("Error adding request:", error);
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
