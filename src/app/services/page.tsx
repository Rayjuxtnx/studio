

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Hammer, HeartPulse, Briefcase, Brush, Car, GraduationCap, Utensils, Music } from 'lucide-react';
import Link from 'next/link';

const serviceCategories = [
  { name: 'Home & Repair', icon: Hammer, description: 'Plumbers, electricians, cleaners & more.' },
  { name: 'Wellness & Beauty', icon: HeartPulse, description: 'Salons, spas, fitness trainers, therapists.' },
  { name: 'Professional', icon: Briefcase, description: 'Lawyers, accountants, consultants.' },
  { name: 'Creative', icon: Brush, description: 'Designers, writers, photographers.' },
  { name: 'Transport', icon: Car, description: 'Taxi services, movers, delivery.' },
  { name: 'Education', icon: GraduationCap, description: 'Tutors, instructors, language lessons.' },
  { name: 'Events', icon: Music, description: 'DJs, planners, photographers, catering.' },
  { name: 'Catering', icon: Utensils, description: 'Personal chefs, event catering.' },
];

export default function ServicesPage() {
  return (
    <>
      <section className="bg-card py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            Find & Book Trusted Services
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            From home repairs to legal advice, discover top-rated professionals across the continent.
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Search for a service (e.g., 'plumber in Nairobi')" className="pl-12 h-12" />
            <Button className="absolute right-2 top-1/2 -translate-y-1/2">Search</Button>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Browse by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {serviceCategories.map((category) => {
                const Icon = category.icon;
                return (
                    <Card key={category.name} className="hover:shadow-lg hover:-translate-y-1 transition-all">
                        <CardHeader>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary/10 rounded-lg">
                                    <Icon className="h-6 w-6 text-primary" />
                                </div>
                                <CardTitle className="font-headline text-xl">{category.name}</CardTitle>
                            </div>
                            <CardDescription className="pt-2">{category.description}</CardDescription>
                        </CardHeader>
                    </Card>
                );
            })}
          </div>
        </div>
      </section>
      
       <section className="bg-card py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-headline text-3xl font-bold mb-4">Are you a Service Provider?</h2>
          <p className="text-muted-foreground mb-8">Join our network of trusted professionals and grow your business.</p>
          <Button size="lg" disabled>
            Start Offering Services (Coming Soon)
          </Button>
        </div>
      </section>
    </>
  );
}
