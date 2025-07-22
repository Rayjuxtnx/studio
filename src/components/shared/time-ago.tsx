

'use client';

import * as React from 'react';

// This function mimics the logic provided by the user for a robust time-ago calculation.
function timeAgo(timestamp: string | number | Date): string {
    const now = new Date();
    const postTime = new Date(timestamp);
    const secondsAgo = Math.floor((now.getTime() - postTime.getTime()) / 1000);

    if (secondsAgo < 60) {
        if (secondsAgo < 5) return 'just now';
        return `${secondsAgo} seconds ago`;
    }
    if (secondsAgo < 3600) {
        const minutes = Math.floor(secondsAgo / 60);
        return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    }
    if (secondsAgo < 86400) {
        const hours = Math.floor(secondsAgo / 3600);
        return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    }
    if (secondsAgo < 2592000) { // approx 30 days
        const days = Math.floor(secondsAgo / 86400);
        return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    }
    if (secondsAgo < 31536000) { // approx 12 months
        const months = Math.floor(secondsAgo / 2592000);
        return `${months} ${months === 1 ? 'month' : 'months'} ago`;
    }
    
    const years = Math.floor(secondsAgo / 31536000);
    return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}


export function TimeAgo({ date }: { date: string | number | Date }) {
    const [displayTime, setDisplayTime] = React.useState(() => timeAgo(date));

    React.useEffect(() => {
        // Set the initial time on mount on the client side.
        setDisplayTime(timeAgo(date));

        // Update the time every minute.
        const intervalId = setInterval(() => {
            setDisplayTime(timeAgo(date));
        }, 60000); // 60000ms = 1 minute

        // Clear the interval when the component unmounts.
        return () => clearInterval(intervalId);
    }, [date]);

    return <span suppressHydrationWarning>{displayTime}</span>;
}
