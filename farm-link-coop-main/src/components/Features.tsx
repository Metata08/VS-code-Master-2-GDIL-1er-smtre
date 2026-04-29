import { Card } from "@/components/ui/card";
import { 
  MapPin, 
  Shield, 
  MessageCircle, 
  CreditCard, 
  Star, 
  Bell,
  Calendar,
  BarChart3
} from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "Géolocalisation",
    description: "Trouvez rapidement les ressources et produits disponibles près de chez vous."
  },
  {
    icon: Shield,
    title: "Transactions sécurisées",
    description: "Paiements protégés et système de gestion des litiges intégré."
  },
  {
    icon: MessageCircle,
    title: "Messagerie instantanée",
    description: "Communiquez directement avec les autres membres en temps réel."
  },
  {
    icon: CreditCard,
    title: "Paiement intégré",
    description: "Système de paiement simple et sécurisé pour toutes vos transactions."
  },
  {
    icon: Star,
    title: "Évaluations",
    description: "Système de notation réciproque pour bâtir la confiance."
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Restez informé des nouvelles opportunités et messages."
  },
  {
    icon: Calendar,
    title: "Calendrier de disponibilité",
    description: "Gérez facilement vos réservations et disponibilités."
  },
  {
    icon: BarChart3,
    title: "Tableaux de bord",
    description: "Suivez vos activités et performances en un coup d'œil."
  }
];

const Features = () => {
  return (
    <section className="py-20 gradient-earth">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Des fonctionnalités pensées pour vous
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Tout ce dont vous avez besoin pour réussir dans l'écosystème agricole moderne
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={feature.title}
                className="p-6 bg-card border-border hover:shadow-soft transition-smooth hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 duration-700"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-12 h-12 gradient-hero rounded-xl flex items-center justify-center mb-4 shadow-soft">
                  <Icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
