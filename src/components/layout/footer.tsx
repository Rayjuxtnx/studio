import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { Facebook, Twitter, Instagram } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <Logo />
            <p className="text-xs text-muted-foreground mt-2">
              &copy; {new Date().getFullYear()} Shop Za Africa. All Rights Reserved.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
             <Link href="/about" className="text-sm text-muted-foreground hover:text-primary">About</Link>
             <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">Contact</Link>
             <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary">Terms</Link>
             <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary">Privacy</Link>
             <div className="flex space-x-4">
                <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5"/></Link>
                <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5"/></Link>
                <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5"/></Link>
             </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
