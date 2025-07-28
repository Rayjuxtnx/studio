
'use server';

import { createClient } from '@/lib/supabase/server';
import type { PublicRequest, User } from '@/lib/types';

export async function getRequests(): Promise<PublicRequest[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('requests')
        .select('*')
        .order('createdAt', { ascending: false });

    if (error) {
        console.error('Error fetching requests:', error);
        return [];
    }
    return data as PublicRequest[];
}

export async function addRequest(requestData: Omit<PublicRequest, 'id' | 'createdAt' | 'requester'>, user: User): Promise<PublicRequest | null> {
    const supabase = createClient();
    
    const newRequest = {
        requester: {
            id: user.id,
            name: user.name,
            image: user.image,
        },
        ...requestData,
    };

    const { data, error } = await supabase
        .from('requests')
        .insert([newRequest])
        .select()
        .single();
    
    if (error) {
        console.error("Error adding request:", error);
        return null;
    }
    return data as PublicRequest;
}
