
import { Shirt, Laptop, Home as HomeIcon, Hammer, Building, Car, Gem, HandCoins, HeartPulse, Utensils, Music, GraduationCap, Sprout, Paintbrush, BrainCircuit, Briefcase, Building2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type CategoryInfo = {
    name: string;
    icon: LucideIcon;
    value: string;
    group: 'Goods' | 'Services' | 'Real Estate & Jobs';
};

// A placeholder for the custom Dog icon to maintain type consistency
function DogIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 5.2a2 2 0 0 1 2-2.2h.4a2 2 0 0 1 2 2.2v.2a2 2 0 0 1-2 2.2h-.4a2 2 0 0 1-2-2.2v-.2z" />
      <path d="M5.2 11.4A6.5 6.5 0 0 0 10 18a6.5 6.5 0 0 0 5-6.6 6.5 6.5 0 0 0-10 0Z" />
      <path d="M2 14v.5a2.5 2.5 0 0 0 2.5 2.5h1.25" />
      <path d="M22 14v.5a2.5 2.5 0 0 1-2.5 2.5h-1.25" />
      <path d="M14.25 18 13 20" />
      <path d="M9.75 18 11 20" />
    </svg>
  )
}

export const categories: CategoryInfo[] = [
    { name: 'Fashion & Apparel', icon: Shirt, value: 'Fashion & Apparel', group: 'Goods' },
    { name: 'Electronics', icon: Laptop, value: 'Electronics', group: 'Goods' },
    { name: 'Home & Decor', icon: HomeIcon, value: 'Home & Decor', group: 'Goods' },
    { name: 'Auto & Transport', icon: Car, value: 'Auto & Transport', group: 'Goods' },
    { name: 'Digital Products', icon: Gem, value: 'Digital Products', group: 'Goods' },
    { name: 'Health & Beauty', icon: HeartPulse, value: 'Health & Beauty', group: 'Goods' },
    { name: 'Food & Beverages', icon: Utensils, value: 'Food & Beverages', group: 'Goods' },
    { name: 'Agriculture', icon: Sprout, value: 'Agriculture', group: 'Goods' },
    { name: 'Crafts & Handmade', icon: Paintbrush, value: 'Crafts & Handmade', group: 'Goods' },
    { name: 'Pets & Animals', icon: DogIcon as LucideIcon, value: 'Pets & Animals', group: 'Goods' },
    { name: 'Services', icon: Hammer, value: 'Services', group: 'Services' },
    { name: 'Finance & Lending', icon: HandCoins, value: 'Finance & Lending', group: 'Services' },
    { name: 'Events & Entertainment', icon: Music, value: 'Events & Entertainment', group: 'Services' },
    { name: 'Education & Training', icon: GraduationCap, value: 'Education & Training', group: 'Services' },
    { name: 'Tech & Development', icon: BrainCircuit, value: 'Tech & Development', group: 'Services' },
    { name: 'Business & B2B', icon: Building2, value: 'Business & B2B', group: 'Services' },
    { name: 'Property', icon: Building, value: 'Property', group: 'Real Estate & Jobs' },
    { name: 'Jobs & Gigs', icon: Briefcase, value: 'Jobs & Gigs', group: 'Real Estate & Jobs' },
];

export const categoryGroups = {
    Goods: categories.filter(c => c.group === 'Goods'),
    Services: categories.filter(c => c.group === 'Services'),
    'Real Estate & Jobs': categories.filter(c => c.group === 'Real Estate & Jobs')
};
