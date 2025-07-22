
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function TermsPage() {
    // Note: This is placeholder text. You should replace it with your actual terms and conditions.
    const lastUpdated = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="bg-muted/40 py-16">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                        <FileText className="mx-auto h-16 w-16 text-primary mb-4" />
                        <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
                            Terms and Conditions
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Last updated: {lastUpdated}
                        </p>
                    </div>

                    <Card>
                        <CardContent className="p-8 space-y-6 text-muted-foreground">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">1. Introduction</h2>
                                <p>Welcome to Shop Za Africa! These terms and conditions outline the rules and regulations for the use of our platform. By accessing this website and using our services, you accept these terms and conditions in full. Do not continue to use Shop Za Africa if you do not agree to all of the terms and conditions stated on this page.</p>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">2. Accounts</h2>
                                <p>When you create an account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.</p>
                                <p>You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password, whether your password is with our Service or a third-party service.</p>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">3. Content</h2>
                                <p>Our Service allows you to post, link, store, share and otherwise make available certain information, text, graphics, videos, or other material ("Content"). You are responsible for the Content that you post on or through the Service, including its legality, reliability, and appropriateness.</p>
                                <p>By posting Content on or through the Service, You represent and warrant that: (i) the Content is yours (you own it) and/or you have the right to use it and the right to grant us the rights and license as provided in these Terms, and (ii) that the posting of your Content on or through the Service does not violate the privacy rights, publicity rights, copyrights, contract rights or any other rights of any person or entity.</p>
                            </div>
                            
                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">4. Prohibited Uses</h2>
                                <p>You may use our platform only for lawful purposes. You may not use our platform in any way that breaches any applicable local, national or international law or regulation, or to send, knowingly receive, upload, download, use or re-use any material which does not comply with our content standards.</p>
                            </div>
                            
                             <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">5. Termination</h2>
                                <p>We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. Upon termination, your right to use the Service will immediately cease.</p>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">6. Governing Law</h2>
                                <p>These Terms shall be governed and construed in accordance with the laws of Kenya, without regard to its conflict of law provisions.</p>
                            </div>
                            
                             <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">7. Changes</h2>
                                <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material we will make reasonable efforts to provide at least 30 days' notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.</p>
                            </div>
                            
                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-foreground font-headline">8. Contact Us</h2>
                                <p>If you have any questions about these Terms, please contact us at support@shopza.africa.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
