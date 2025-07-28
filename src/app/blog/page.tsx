
import { BlogPostCard } from '@/components/blog-post-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { allPosts } from '@/lib/placeholder-data';
import { Newspaper, Search } from 'lucide-react';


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
