
'use client';

import * as React from 'react';
import { formatDistanceToNow } from 'date-fns';

export function TimeAgo({ date }: { date: string | number | Date }) {
    const [timeAgo, setTimeAgo] = React.useState(() => 
        formatDistanceToNow(new Date(date), { addSuffix: true })
    );

    React.useEffect(() => {
        const dateObj = new Date(date);
        
        // Initial update
        setTimeAgo(formatDistanceToNow(dateObj, { addSuffix: true }));

        // Set up interval to update every minute
        const intervalId = setInterval(() => {
            setTimeAgo(formatDistanceToNow(dateObj, { addSuffix: true }));
        }, 60000); // 60000 ms = 1 minute

        // Cleanup interval on component unmount
        return () => clearInterval(intervalId);
    }, [date]);

    return <span suppressHydrationWarning>{timeAgo}</span>;
}
