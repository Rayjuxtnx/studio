
'use client';

import * as React from 'react';
import { formatDistanceToNow } from 'date-fns';

export function TimeAgo({ date }: { date: string | number | Date }) {
    const [timeAgo, setTimeAgo] = React.useState('');

    React.useEffect(() => {
        const updateTimer = () => {
            setTimeAgo(formatDistanceToNow(new Date(date), { addSuffix: true }));
        };
        
        updateTimer(); // Set initial value
        const intervalId = setInterval(updateTimer, 60000); // Update every minute

        return () => clearInterval(intervalId);
    }, [date]);

    return <span suppressHydrationWarning>{timeAgo}</span>;
}
