

'use client';

import * as React from 'react';
import { formatDistanceToNow, differenceInSeconds } from 'date-fns';

export function TimeAgo({ date }: { date: string | number | Date }) {
    const [timeAgo, setTimeAgo] = React.useState('');

    React.useEffect(() => {
        const dateObj = new Date(date);

        const update = () => {
            const seconds = differenceInSeconds(new Date(), dateObj);

            if (seconds < 5) {
                 setTimeAgo('just now');
            } else if (seconds < 60) {
                setTimeAgo(`${seconds} seconds ago`);
            } else {
                setTimeAgo(formatDistanceToNow(dateObj, { addSuffix: true }));
            }
        };

        update(); // Initial update

        const intervalId = setInterval(update, 1000); // Update every second

        return () => clearInterval(intervalId); // Cleanup on unmount
    }, [date]);

    return <span suppressHydrationWarning>{timeAgo}</span>;
}
