import { Card } from "@/components/ui/card";
import { Search, MessageSquare, CheckCircle, TrendingUp } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Recherchez",
    description: "Trouvez le matériel, les terres ou les produits dont vous avez besoin grâce à nos filtres avancés.",
    number: "01"
  },
  {
    icon: MessageSquare,
    title: "Connectez",
    description: "Entrez en contact direct avec les autres membres de la communauté via notre messagerie sécurisée.",
    number: "02"
  },
  {
    icon: CheckCircle,
    title: "Transactez",
    description: "Réservez, achetez ou vendez en toute sécurité grâce à notre système de paiement intégré.",
    number: "03"
  },
  {
    icon: TrendingUp,
    title: "Développez",
    description: "Optimisez votre activité et construisez des relations durables au sein de l'écosystème agricole.",
    number: "04"
  }
];

const HowItWorks = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Comment ça marche ?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Un processus simple en quatre étapes pour commencer à collaborer
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Card 
                  key={step.number}
                  className="relative p-6 bg-card border-border hover:shadow-soft transition-smooth animate-in fade-in slide-in-from-bottom-6 duration-700"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute -top-4 left-6 w-12 h-12 gradient-hero rounded-xl flex items-center justify-center shadow-soft">
                    <span className="text-lg font-bold text-primary-foreground">{step.number}</span>
                  </div>

                  <div className="mt-8 mb-4">
                    <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">
                      {step.title}
                    </h3>
                  </div>

                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>

                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-6">
                      <div className="w-full h-0.5 bg-border"></div>
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-border"></div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
