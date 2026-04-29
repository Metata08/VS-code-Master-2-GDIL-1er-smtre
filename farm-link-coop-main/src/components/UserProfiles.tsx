import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, UserCircle, Tractor, ShoppingBasket } from "lucide-react";
import farmerIcon from "@/assets/farmer-icon.jpg";
import equipmentIcon from "@/assets/equipment-icon.jpg";
import productsIcon from "@/assets/products-icon.jpg";

const profiles = [
  {
    icon: farmerIcon,
    lucideIcon: UserCircle,
    title: "Agriculteur",
    description: "Accédez au matériel dont vous avez besoin, trouvez des terres et vendez vos récoltes directement aux clients.",
    features: [
      "Location de matériel agricole",
      "Recherche de terres cultivables",
      "Vente de vos produits",
      "Gestion des commandes"
    ],
    color: "primary"
  },
  {
    icon: equipmentIcon,
    lucideIcon: Tractor,
    title: "Propriétaire de Matériel",
    description: "Maximisez la rentabilité de votre parc matériel en le mettant à disposition des agriculteurs.",
    features: [
      "Gestion du parc matériel",
      "Calendrier de disponibilité",
      "Suivi des revenus",
      "Visibilité optimale"
    ],
    color: "secondary"
  },
  {
    icon: productsIcon,
    lucideIcon: ShoppingBasket,
    title: "Client / Acheteur",
    description: "Achetez des produits frais directement auprès des agriculteurs, en gros ou hors saison.",
    features: [
      "Produits frais et locaux",
      "Achat en gros disponible",
      "Produits hors saison",
      "Contact direct producteur"
    ],
    color: "accent"
  }
];

const UserProfiles = () => {
  return (
    <section className="py-20 gradient-earth">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Trois profils, une communauté
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            G5 Agricole s'adapte à vos besoins, que vous soyez producteur, propriétaire d'équipement ou acheteur.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {profiles.map((profile, index) => {
            const LucideIcon = profile.lucideIcon;
            return (
              <Card 
                key={profile.title}
                className="group bg-card hover:shadow-glow transition-smooth border-border p-8 flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-700"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="mb-6 relative">
                  <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden shadow-soft">
                    <img 
                      src={profile.icon} 
                      alt={profile.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-smooth"
                    />
                  </div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-soft">
                    <LucideIcon className="w-6 h-6 text-primary-foreground" />
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-foreground mb-3 text-center">
                  {profile.title}
                </h3>
                
                <p className="text-muted-foreground mb-6 text-center flex-grow">
                  {profile.description}
                </p>

                <ul className="space-y-3 mb-6">
                  {profile.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center mt-0.5 flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      </div>
                      <span className="text-sm text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button variant="outline" className="w-full group/btn">
                  En savoir plus
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default UserProfiles;
