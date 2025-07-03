import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import { type Product } from '@/lib/types';
import Link from 'next/link';

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Handwoven Kente Scarf',
    description: 'A beautiful, vibrant scarf made with traditional Kente weaving techniques from Ghana.',
    price: 3500,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'african fabric',
    category: 'Fashion',
  },
  {
    id: '2',
    name: 'Maasai Beaded Necklace',
    description: 'Stunning handcrafted necklace with intricate beadwork, made by Maasai artisans in Kenya.',
    price: 2200,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'african jewelry',
    category: 'Jewelry',
    negotiable: true,
  },
  {
    id: '3',
    name: 'Ethiopian Coffee Beans',
    description: 'Rich and aromatic single-origin coffee beans from the Yirgacheffe region of Ethiopia.',
    price: 1800,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'coffee beans',
    category: 'Groceries',
  },
  {
    id: '4',
    name: 'Carved Makonde Sculpture',
    description: 'A unique and expressive wooden sculpture, hand-carved by the Makonde people of Tanzania.',
    price: 12500,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'wood sculpture',
    category: 'Art',
    negotiable: true,
  },
  {
    id: '5',
    name: 'Nigerian Adire T-Shirt',
    description: 'Modern t-shirt featuring traditional Adire indigo dye patterns from Nigeria.',
    price: 2800,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'african fashion',
    category: 'Fashion',
  },
  {
    id: '6',
    name: 'Moroccan Leather Babouches',
    description: 'Comfortable and stylish handmade leather slippers from Marrakech.',
    price: 4500,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'leather shoes',
    category: 'Footwear',
  },
   {
    id: '7',
    name: 'Rwandan Agaseke Basket',
    description: 'A traditional "peace basket" with a pointed lid, woven from natural fibers.',
    price: 3200,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'woven basket',
    category: 'Home Decor',
  },
   {
    id: '8',
    name: 'South African Rooibos Tea',
    description: 'Naturally caffeine-free and antioxidant-rich herbal tea from the Cederberg mountains.',
    price: 1500,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'tea box',
    category: 'Groceries',
  },
   {
    id: '9',
    name: 'Senegalese Wolof Jollof Spice Mix',
    description: 'The perfect spice blend to create the iconic West African Jollof rice dish.',
    price: 950,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'spices cooking',
    category: 'Groceries',
  },
  {
    id: '10',
    name: 'Zimbabwean Shona Stone Bust',
    description: 'A powerful and elegant bust, hand-carved from serpentine stone by Shona artists.',
    price: 18000,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'stone sculpture',
    category: 'Art',
  },
  {
    id: '11',
    name: 'Egyptian Cotton Bed Set',
    description: 'Luxuriously soft and durable bed linen made from the finest Egyptian cotton.',
    price: 9800,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'luxury bedding',
    category: 'Home Decor',
  },
  {
    id: '12',
    name: 'Ugandan Barkcloth Wallet',
    description: 'A sustainable and unique wallet made from the bark of the Mutuba tree.',
    price: 2100,
    image: 'https://placehold.co/600x400.png',
    'data-ai-hint': 'leather wallet',
    category: 'Fashion',
  },
];

const featuredProducts = mockProducts.slice(0, 4);
const newArrivals = mockProducts.slice(4, 8);


export default function Home() {
  return (
    <>
      <section className="bg-card py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            The Heart of African Commerce
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Discover authentic products from sellers across the continent. Your one-stop marketplace for African creativity and craftsmanship.
          </p>
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
            <Link href="#featured">Start Exploring</Link>
          </Button>
        </div>
      </section>

      <section id="featured" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Featured Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      
      <section className="bg-card py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">New Arrivals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Art & Home Decor</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {mockProducts.filter(p => p.category === 'Art' || p.category === 'Home Decor').slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
