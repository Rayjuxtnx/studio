
import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { Facebook, Twitter, Instagram, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function Footer() {
  const footerLinks = {
    company: [
      { href: '/about', label: 'About Us' },
      { href: '/blog', label: 'Blog' },
      { href: '/careers', label: 'Careers' },
      { href: '/contact', label: 'Contact' },
    ],
    forUsers: [
      { href: '/', label: 'Shop Products' },
      { href: '/services', label: 'Book Services' },
      { href: '#', label: 'Find Rentals' },
      { href: '/jobs', label: 'Find a Job' },
    ],
    forVendors: [
      { href: '/sell', label: 'Sell on Shop Za' },
      { href: '/sell/service', label: 'List Your Service' },
      { href: '/jobs', label: 'Post a Job' },
      { href: '/dashboard/seller', label: 'Seller Hub' },
    ],
    legal: [
      { href: '/terms', label: 'Terms of Service' },
      { href: '#', label: 'Privacy Policy' },
      { href: '#', label: 'Cookie Policy' },
      { href: '/help', label: 'Help Center' },
    ],
  };

  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="text-sm text-muted-foreground mt-4">
              Africa's Digital City for Everything.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold font-headline">Company</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold font-headline">For Users</h4>
            <ul className="space-y-2">
              {footerLinks.forUsers.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold font-headline">For Vendors</h4>
            <ul className="space-y-2">
              {footerLinks.forVendors.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1 space-y-4">
            <h4 className="font-semibold font-headline">Stay in the loop</h4>
            <p className="text-sm text-muted-foreground">Join our newsletter to get the latest trends and platform updates.</p>
            <div className="flex w-full max-w-sm items-center space-x-2">
              <Input type="email" placeholder="Email" />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center">
            <h4 className="font-semibold font-headline mb-6 text-muted-foreground">Our Partners (Coming Soon)</h4>
            <div className="flex justify-center items-center gap-8 md:gap-12 flex-wrap" title="Coming soon">
                {/* Uber Logo */}
                <svg className="h-6 text-muted-foreground fill-current" role="img" viewBox="0 0 24 24"><path d="M12.152 2.016a9.936 9.936 0 0 0-9.936 9.936c0 5.488 4.448 9.936 9.936 9.936s9.936-4.448 9.936-9.936a9.936 9.936 0 0 0-9.936-9.936M15.04 17.52H8.912v-1.152h6.128zm-3.072-3.36a3.288 3.288 0 0 1-3.264-3.264V9.6h1.2V9.456a2.088 2.088 0 0 1 2.064-2.064h1.152a2.088 2.088 0 0 1 2.064 2.064V9.6h1.2v1.296a3.288 3.288 0 0 1-3.264 3.264z"/></svg>
                {/* DHL Logo */}
                <div className="relative h-10 w-24">
                    <div className="absolute inset-0 bg-yellow-400 rounded-md"></div>
                    <svg className="absolute inset-0 h-full w-full text-red-600 fill-current" viewBox="0 0 100 35"><path d="M0 0h100v35H0z"/><path d="M12 8h10v19H12zm23 0h10v19H35zm27 0h14v2h-6v15h-2V10h-6zm-41 2h6v15H24v-2h4zM47 10h6v15H47v-2h4v-3h-4v-2h4v-3h-4zm30 0h6v15H77v-2h4v-3h-4v-2h4v-3h-4z" fill="#fff"/></svg>
                </div>
                {/* Glovo Logo */}
                <svg className="h-6 text-muted-foreground fill-current" role="img" viewBox="0 0 100 35"><path d="M37.3 3.6c-6.2 0-11.2 5-11.2 11.2s5 11.2 11.2 11.2 11.2-5 11.2-11.2-5-11.2-11.2-11.2zm0 18.5c-4 0-7.2-3.2-7.2-7.2s3.2-7.2 7.2-7.2 7.2 3.2 7.2 7.2-3.2 7.2-7.2 7.2zM60.9 8.2v12.8c0 2.2-1.8 4-4 4s-4-1.8-4-4V8.2c0-2.2 1.8-4 4-4s4 1.8 4 4zM77.3 3.6c-6.2 0-11.2 5-11.2 11.2s5 11.2 11.2 11.2 11.2-5 11.2-11.2-5-11.2-11.2-11.2zm0 18.5c-4 0-7.2-3.2-7.2-7.2s3.2-7.2 7.2-7.2 7.2 3.2 7.2 7.2-3.2 7.2-7.2 7.2zM12.5 4.1C5.6 4.1 0 9.7 0 16.6c0 5.4 3.4 10 8.2 11.9l1.8-3.1C6.9 24.1 4.5 20.6 4.5 16.6c0-4.4 3.6-8 8-8s8 3.6 8 8c0 .2 0 .4-.1.6l3.5.5c.2-1.2.3-2.4.3-3.6 0-6.9-5.6-12.5-12.5-12.5zM96 8.2v12.8c0 2.2-1.8 4-4 4s-4-1.8-4-4V8.2c0-2.2 1.8-4 4-4s4 1.8 4 4z"/></svg>
                {/* ABSA Logo */}
                <svg className="h-8 text-red-600 fill-current" viewBox="0 0 200 50"><path d="M25 0c-13.8 0-25 11.2-25 25s11.2 25 25 25h150c13.8 0 25-11.2 25-25S188.8 0 175 0H25zm11.3 10.3h10.4l-4.2 11.8h-2l-4.2-11.8zm-7.6 13.7l6.2 15.7h2l6.2-15.7h-3.4l-4.5 11.2-4.5-11.2h-2zm25.9-13.7h10.4l-4.2 11.8h-2l-4.2-11.8zm-7.6 13.7l6.2 15.7h2l6.2-15.7h-3.4l-4.5 11.2-4.5-11.2h-2zm32.1-13.7c4.6 0 8.3 3.7 8.3 8.3s-3.7 8.3-8.3 8.3h-4.2v-16.6h4.2zm0 14.6c3.5 0 6.3-2.8 6.3-6.3s-2.8-6.3-6.3-6.3h-2.2v12.6h2.2zm18.1-14.6h10.4l-4.2 11.8h-2l-4.2-11.8zm-7.6 13.7l6.2 15.7h2l6.2-15.7h-3.4l-4.5 11.2-4.5-11.2h-2zM151.3 10.3h10.4v16.6h-2v-7.3h-8.4v7.3h-2v-16.6z"/></svg>
            </div>
        </div>

        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Shop Za Africa. All Rights Reserved.
          </p>
          <div className="flex space-x-4">
            <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5"/></Link>
            <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5"/></Link>
            <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5"/></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
