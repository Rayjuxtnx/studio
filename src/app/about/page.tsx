
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, Globe, Heart, Users } from "lucide-react";

const teamMembers = [
    { name: 'Juma Mwangi', role: 'Founder & CEO', image: 'https://placehold.co/100x100.png', 'data-ai-hint': 'man portrait' },
    { name: 'Amina Diallo', role: 'Head of Product', image: 'https://placehold.co/100x100.png', 'data-ai-hint': 'woman portrait' },
    { name: 'Folake Adebayo', role: 'Lead Engineer', image: 'https://placehold.co/100x100.png', 'data-ai-hint': 'woman portrait tech' },
    { name: 'Kwame Osei', role: 'Head of Marketing', image: 'https://placehold.co/100x100.png', 'data-ai-hint': 'man portrait smiling' },
]

const values = [
    { icon: Users, title: 'Empowerment', description: 'Providing tools and opportunities for individuals and businesses to thrive in the digital economy.' },
    { icon: Globe, title: 'Unity', description: 'Connecting the continent by breaking down digital and physical barriers to trade and collaboration.' },
    { icon: Heart, title: 'Trust', description: 'Building a secure and reliable platform where every transaction is handled with integrity and care.' },
    { icon: Building, title: 'Innovation', description: 'Continuously developing new solutions to meet the unique challenges and opportunities of the African market.' },
]

export default function AboutPage() {
    return (
        <div className="bg-background">
            <section className="bg-card py-20 md:py-32">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
                        Our Mission: To Build Africa's Digital City
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                        We are creating a single, unified digital platform where commerce, services, opportunities, and finance converge, empowering every African to connect, transact, and prosper.
                    </p>
                </div>
            </section>
            
            <section className="py-16">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                             <h2 className="font-headline text-3xl font-bold mb-4">Our Vision</h2>
                             <p className="text-muted-foreground mb-4">
                                Shop Za Africa was born from a simple yet powerful idea: what if the entire African continent could operate as a single digital economy? What if a craftswoman in Kigali could easily sell her goods to a customer in Lagos, a developer in Accra could find work with a startup in Nairobi, and a family in Cape Town could seamlessly book a holiday rental in Zanzibar?
                             </p>
                             <p className="text-muted-foreground">
                                We are building this reality. We are creating the digital infrastructure—the roads, the marketplaces, the financial systems—for a new era of pan-African prosperity. Our platform is more than just an app; it's a digital city, a bustling hub of activity designed for the unique dynamism of Africa.
                             </p>
                        </div>
                        <div className="relative h-80 rounded-lg overflow-hidden">
                           <img src="https://placehold.co/600x400.png" alt="Map of Africa with connection lines" className="w-full h-full object-cover" data-ai-hint="digital africa" />
                        </div>
                    </div>
                </div>
            </section>

             <section className="py-16 bg-card">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="font-headline text-3xl font-bold">Our Values</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto mt-2">The principles that guide our mission.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {values.map(value => {
                             const Icon = value.icon;
                             return (
                                <Card key={value.title} className="text-center border-0 shadow-none bg-transparent">
                                    <CardHeader className="items-center">
                                         <div className="p-4 bg-primary/10 rounded-full w-fit">
                                            <Icon className="h-8 w-8 text-primary" />
                                        </div>
                                        <CardTitle className="pt-4 font-headline">{value.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">{value.description}</p>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            </section>

            <section className="py-16">
                <div className="container mx-auto px-4">
                     <div className="text-center mb-12">
                        <h2 className="font-headline text-3xl font-bold">Meet the Team</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto mt-2">The passionate individuals driving the vision of Shop Za Africa.</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                       {teamMembers.map(member => (
                           <div key={member.name} className="text-center">
                               <Avatar className="h-32 w-32 mx-auto mb-4">
                                   <AvatarImage src={member.image} data-ai-hint={member['data-ai-hint']} />
                                   <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                               </Avatar>
                               <h3 className="font-semibold text-lg">{member.name}</h3>
                               <p className="text-primary font-medium">{member.role}</p>
                           </div>
                       ))}
                    </div>
                </div>
            </section>
        </div>
    )
}
