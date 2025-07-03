import React from 'react';
import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="p-1.5 bg-primary rounded-md">
        <Flame className="text-primary-foreground h-5 w-5" />
      </div>
      <span className="text-lg font-bold font-headline text-foreground tracking-tight">
        Shop Za Africa
      </span>
    </div>
  );
}
