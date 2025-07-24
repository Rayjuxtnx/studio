
'use client';

import { useLoading } from '@/hooks/use-loading';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export function LoadingOverlay() {
  const { isLoading } = useLoading();

  if (!isLoading) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner className="h-10 w-10 text-primary" />
        <p className="text-lg font-semibold text-foreground">Loading...</p>
      </div>
    </div>
  );
}
