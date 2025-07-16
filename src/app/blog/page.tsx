
import { BlogPostCard } from '@/components/blog-post-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Newspaper, Search } from 'lucide-react';

const allPosts = [
    {
      title: '5 Tips for Starting Your Online Business in Africa',
      description: 'A beginner\'s guide to navigating the e-commerce landscape and finding success.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'business planning',
      category: 'Business Tips',
      author: 'Juma Mwangi',
      date: 'Aug 5, 2024',
      href: '/blog/post-1'
    },
    {
      title: 'The Rise of Digital Payments: M-Pesa, VirtualPay, and Beyond',
      description: 'How mobile money is transforming commerce and what it means for you.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'mobile payment',
      category: 'Finance',
      author: 'Amina Diallo',
      date: 'Aug 2, 2024',
      href: '/blog/post-2'
    },
    {
      title: 'Spotlight: The Artisans Behind Our Handwoven Baskets',
      description: 'Meet the talented weavers from Kigali who are preserving tradition and empowering their community.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'artisan weaving basket',
      category: 'Community Stories',
      author: 'Shop Za Africa',
      date: 'Jul 28, 2024',
      href: '/blog/post-3'
    },
    {
      title: 'How to Take Stunning Product Photos with Your Smartphone',
      description: 'You don\'t need expensive gear to make your products look amazing. Here\'s how.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'smartphone photography',
      category: 'Seller Tips',
      author: 'Folake Adebayo',
      date: 'Jul 25, 2024',
      href: '/blog/post-4'
    },
     {
      title: 'Navigating Cross-Border Logistics in East Africa',
      description: 'A deep dive into the challenges and opportunities of shipping across the region.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'logistics truck',
      category: 'Business',
      author: 'Juma Mwangi',
      date: 'Jul 22, 2024',
      href: '/blog/post-5'
    },
     {
      title: 'The Future of Work is Here: Embracing the Gig Economy',
      description: 'Why freelancing and short-term contracts are becoming a cornerstone of Africa\'s economy.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'remote work laptop',
      category: 'Careers',
      author: 'Amina Diallo',
      date: 'Jul 19, 2024',
      href: '/blog/post-6'
    }
  ];

export default function BlogPage() {
  return (
    <>
      <section className="bg-card py-20">
        <div className="container mx-auto px-4 text-center">
            <Newspaper className="mx-auto h-16 w-16 text-primary mb-4" />
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            Shop Za Africa Blog
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Insights, stories, and tips for growth from across the African digital landscape.
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Search articles..." className="pl-12 h-12" />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allPosts.map((post) => (
              <BlogPostCard key={post.title} post={post} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
