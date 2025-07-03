import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Medal, Gift, Star } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

export default function RewardsPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Loyalty & Rewards</h1>
      
      <Card>
        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
          <Medal className="h-12 w-12 text-primary" />
          <div>
            <CardTitle className="font-headline">Your Loyalty Status</CardTitle>
            <CardDescription>Earn points with every purchase to unlock exclusive rewards.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center md:text-left">
            <p className="text-sm text-muted-foreground">Current Points</p>
            <p className="text-4xl font-bold">0</p>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm font-medium">Bronze Tier</p>
              <p className="text-sm text-muted-foreground">Next Tier: Silver (at 1,000 points)</p>
            </div>
            <Progress value={0} />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Redeemable Rewards</CardTitle>
          <CardDescription>Use your points to claim these rewards.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="border rounded-lg p-6 flex flex-col items-center text-center bg-muted/40">
              <Gift className="h-10 w-10 text-muted-foreground mb-4" />
              <h3 className="font-semibold">10% Off Coupon</h3>
              <p className="text-sm text-muted-foreground mb-2">Valid on any order</p>
              <div className="flex items-center gap-1 font-bold text-lg text-primary mb-4">
                <Star className="h-5 w-5 fill-current" />
                <span>500 Points</span>
              </div>
              <Button disabled>Redeem</Button>
            </div>
             <div className="border rounded-lg p-6 flex flex-col items-center text-center bg-muted/40">
              <Gift className="h-10 w-10 text-muted-foreground mb-4" />
              <h3 className="font-semibold">Free Shipping</h3>
              <p className="text-sm text-muted-foreground mb-2">On your next order</p>
              <div className="flex items-center gap-1 font-bold text-lg text-primary mb-4">
                <Star className="h-5 w-5 fill-current" />
                <span>1,000 Points</span>
              </div>
              <Button disabled>Redeem</Button>
            </div>
             <div className="border rounded-lg p-6 flex flex-col items-center text-center bg-muted/40">
              <Gift className="h-10 w-10 text-muted-foreground mb-4" />
              <h3 className="font-semibold">KES 500 Gift Card</h3>
              <p className="text-sm text-muted-foreground mb-2">For your next purchase</p>
              <div className="flex items-center gap-1 font-bold text-lg text-primary mb-4">
                <Star className="h-5 w-5 fill-current" />
                <span>2,500 Points</span>
              </div>
              <Button disabled>Redeem</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
