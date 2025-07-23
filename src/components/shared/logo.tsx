
import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="p-1.5 bg-primary rounded-md">
        <Image src="/logo-mark.svg" alt="Shop Za Africa Flame" width={20} height={20} />
      </div>
      <span className="text-lg font-bold font-headline text-foreground tracking-tight">
        Shop Za Africa
      </span>
    </div>
  );
}
