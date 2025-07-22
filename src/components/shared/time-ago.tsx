
'use client';

import * as React from 'react';

// This function mimics the logic provided by the user for a robust time-ago calculation.
function timeAgo(timestamp: string | number | Date): string {
    const now = new Date();
    const postTime = new Date(timestamp);
    const secondsAgo = Math.floor((now.getTime() - postTime.getTime()) / 1000);

    if (secondsAgo < 5) return 'just now';
    if (secondsAgo < 60) return `${secondsAgo} seconds ago`;
    
    const minutesAgo = Math.floor(secondsAgo / 60);
    if (minutesAgo < 60) return `${minutesAgo} ${minutesAgo === 1 ? 'minute' : 'minutes'} ago`;
    
    const hoursAgo = Math.floor(minutesAgo / 60);
    if (hoursAgo < 24) return `${hoursAgo} ${hoursAgo === 1 ? 'hour' : 'hours'} ago`;
    
    const daysAgo = Math.floor(hoursAgo / 24);
    if (daysAgo < 30) return `${daysAgo} ${daysAgo === 1 ? 'day' : 'days'} ago`;

    const monthsAgo = Math.floor(daysAgo / 30);
    if (monthsAgo < 12) return `${monthsAgo} ${monthsAgo === 1 ? 'month' : 'months'} ago`;

    const yearsAgo = Math.floor(monthsAgo / 12);
    return `${yearsAgo} ${yearsAgo === 1 ? 'year' : 'years'} ago`;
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
