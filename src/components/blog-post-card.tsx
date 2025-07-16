
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ArrowRight } from 'lucide-react';

interface BlogPostCardProps {
  post: {
    title: string;
    description: string;
    image: string;
    'data-ai-hint'?: string;
    category: string;
    author: string;
    date: string;
    href: string;
  };
}

export function BlogPostCard({ post }: BlogPostCardProps) {
  return (
    <Link href={post.href} className="group block">
      <Card className="overflow-hidden h-full flex flex-col hover:border-primary/50 transition-colors">
        <CardHeader className="p-0">
          <div className="relative aspect-video">
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform"
              data-ai-hint={post['data-ai-hint']}
            />
          </div>
        </CardHeader>
        <CardContent className="p-6 flex-grow">
          <Badge variant="secondary" className="mb-2">{post.category}</Badge>
          <CardTitle className="font-headline text-xl mb-2">{post.title}</CardTitle>
          <CardDescription>{post.description}</CardDescription>
        </CardContent>
        <CardFooter className="p-6 pt-0 flex justify-between items-center text-sm text-muted-foreground">
           <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                    {/* In a real app, author images would be stored */}
                    <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold text-foreground">{post.author}</p>
                    <p className="text-xs">{post.date}</p>
                </div>
           </div>
           <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
        </CardFooter>
      </Card>
    </Link>
  );
}
