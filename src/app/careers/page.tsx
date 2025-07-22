
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, MapPin, Clock } from "lucide-react";

const jobOpenings = [
    {
        title: 'Senior Frontend Engineer',
        location: 'Nairobi, Kenya (Remote)',
        type: 'Full-time',
        department: 'Engineering',
    },
    {
        title: 'Head of Product',
        location: 'Lagos, Nigeria',
        type: 'Full-time',
        department: 'Product',
    },
    {
        title: 'Platform Operations Manager',
        location: 'Accra, Ghana',
        type: 'Full-time',
        department: 'Operations',
    },
    {
        title: 'Community Manager (Francophone Africa)',
        location: 'Dakar, Senegal',
        type: 'Contract',
        department: 'Marketing',
    }
];

export default function CareersPage() {
    return (
        <div className="bg-background">
            <section className="bg-card py-20 md:py-32">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
                        Join Our Mission
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                        We're building the digital infrastructure for a new era of pan-African prosperity. If you're passionate about technology and empowering the continent, we want to hear from you.
                    </p>
                </div>
            </section>
            
            <section className="py-16">
                <div className="container mx-auto px-4 max-w-4xl">
                    <h2 className="font-headline text-3xl font-bold text-center mb-10">Current Openings</h2>
                    <div className="space-y-6">
                        {jobOpenings.map((job) => (
                             <Card key={job.title}>
                                <CardHeader>
                                    <CardTitle>{job.title}</CardTitle>
                                    <CardDescription>{job.department}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex items-center gap-6 text-sm text-muted-foreground">
                                   <div className="flex items-center gap-2">
                                       <MapPin className="h-4 w-4" />
                                       <span>{job.location}</span>
                                   </div>
                                    <div className="flex items-center gap-2">
                                       <Clock className="h-4 w-4" />
                                       <span>{job.type}</span>
                                   </div>
                                </CardContent>
                                <CardFooter>
                                    <Button>Apply Now</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>

                    <div className="text-center mt-12">
                        <p className="text-muted-foreground">Don't see a role that fits? We're always looking for talented people.</p>
                        <Button variant="link" className="text-lg">Get in touch</Button>
                    </div>
                </div>
            </section>
        </div>
    )
}
