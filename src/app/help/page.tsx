
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { HelpCircle } from "lucide-react"

const generalFaqs = [
    {
        question: "What is Shop Za Africa?",
        answer: "Shop Za Africa is a unified digital platform designed for the African continent. It's a 'digital city' where you can buy and sell products, book services, find jobs, rent property, and manage your finances securely with our VirtualPay wallet."
    },
    {
        question: "How do I create an account?",
        answer: "You can create an account by clicking the 'Sign Up' button on the homepage. You will need to provide your name, email, and a password. You will also be asked to choose a role (e.g., Buyer, Seller)."
    },
    {
        question: "What is VirtualPay?",
        answer: "VirtualPay is your secure digital wallet within Shop Za Africa. You can top it up using various methods like Mobile Money or a credit card. Use it for instant, secure payments for all products and services on the platform, and to send money to other users."
    }
];

const buyerFaqs = [
    {
        question: "How do I buy a product?",
        answer: "Simply browse the marketplace, find a product you like, and click 'Add to Cart'. When you're ready, go to your cart and proceed to checkout. You can pay using your VirtualPay wallet or other available payment methods."
    },
    {
        question: "What if I have a problem with my order?",
        answer: "If you have an issue with an order, you can go to the 'My Orders' page in your dashboard and click the 'Report Issue' button on the relevant order. Our support team will investigate and get back to you within 72 hours."
    },
    {
        question: "How do returns work?",
        answer: "Return policies vary by seller. You can initiate a return from your 'Returns' page on your dashboard. If a seller is unresponsive or a dispute arises, you can use the 'Report Issue' feature on the order for our team to mediate."
    }
];

const sellerFaqs = [
    {
        question: "How do I start selling?",
        answer: "First, sign up as a 'Seller'. You will need to activate your seller account by paying a small monthly subscription fee. This helps us maintain a secure platform and provide you with powerful tools. Once subscribed, you can start listing products or services."
    },
    {
        question: "Why do I need to verify my identity (KYC)?",
        answer: "Identity Verification (Know Your Customer) is crucial for platform safety and trust. Verified sellers get a badge on their profile, which can increase customer confidence. It also unlocks features like listing more products."
    },
    {
        question: "How do I get paid for my sales?",
        answer: "When an order is completed, the payment (minus a small platform fee) is credited to your Seller Wallet. You can view your balance in the Seller Hub. From there, you can withdraw your funds to your linked Mobile Money, PayPal, or bank account. You can also request an advance on pending payouts."
    }
];

const affiliateFaqs = [
    {
        question: "How do I start earning as an affiliate?",
        answer: "Simply share your main referral link or create custom links for specific products. When someone makes a purchase through your link within the cookie period, you earn a commission. It's that simple!"
    },
    {
        question: "Where can I find my referral link?",
        answer: "Your main referral link is displayed prominently at the top of your affiliate dashboard. You can also generate custom links for specific products or campaigns using the tools provided."
    },
    {
        question: "How much commission do I earn?",
        answer: "The standard commission rate is a percentage of the sale amount. Rates may vary during special promotions or for specific product categories. You can see the commission for each successful referral in your 'Commissions & Referrals' table."
    },
    {
        question: "When and how do I get paid?",
        answer: "Commissions are first marked as 'Approved' after the order's return period has passed. Once approved, the amount is added to your 'Available for Payout' balance. You can then request a withdrawal to your preferred payout method (e.g., Mobile Money, PayPal, Bank)."
    }
];

export default function HelpPage() {
  return (
    <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
                <HelpCircle className="mx-auto h-16 w-16 text-primary mb-4" />
                <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
                    Help & FAQ
                </h1>
                <p className="text-lg text-muted-foreground">
                    Find answers to common questions about using Shop Za Africa.
                </p>
            </div>

            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>General Questions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                            {generalFaqs.map((faq, index) => (
                                <AccordionItem value={`general-${index}`} key={index}>
                                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                                    <AccordionContent>
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>For Buyers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                           {buyerFaqs.map((faq, index) => (
                                <AccordionItem value={`buyer-${index}`} key={index}>
                                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                                    <AccordionContent>
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>For Sellers & Providers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                           {sellerFaqs.map((faq, index) => (
                                <AccordionItem value={`seller-${index}`} key={index}>
                                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                                    <AccordionContent>
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
                 <Card id="affiliate-faq">
                    <CardHeader>
                        <CardTitle>For Affiliates</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                           {affiliateFaqs.map((faq, index) => (
                                <AccordionItem value={`affiliate-${index}`} key={index}>
                                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                                    <AccordionContent>
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  )
}
