import { Button } from "@/components/ui/button";
import { ArrowRight, Sprout } from "lucide-react";
import heroImage from "@/assets/hero-agriculture.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="Agricultural landscape" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-foreground/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sprout className="w-8 h-8 text-secondary" />
            <span className="text-secondary font-semibold text-lg">G5 Agricole</span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-background mb-6 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100">
            L'écosystème digital qui connecte le monde agricole
          </h1>
          
          <p className="text-xl sm:text-2xl text-background/90 mb-8 max-w-2xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
            Matériel agricole, terres, produits frais : tout ce dont vous avez besoin pour optimiser votre production et vos ventes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-7 duration-700 delay-300">
            <Button size="xl" variant="hero" className="group">
              Commencer maintenant
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button size="xl" variant="outline" className="bg-background/10 backdrop-blur-sm border-background/30 text-background hover:bg-background/20">
              En savoir plus
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500">
            <div className="text-center sm:text-left">
              <div className="text-3xl sm:text-4xl font-bold text-secondary">1000+</div>
              <div className="text-background/80 mt-1">Agriculteurs</div>
            </div>
            <div className="text-center sm:text-left">
              <div className="text-3xl sm:text-4xl font-bold text-secondary">500+</div>
              <div className="text-background/80 mt-1">Équipements</div>
            </div>
            <div className="text-center sm:text-left">
              <div className="text-3xl sm:text-4xl font-bold text-secondary">2000+</div>
              <div className="text-background/80 mt-1">Produits</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-background/50 flex items-start justify-center p-2">
          <div className="w-1 h-3 bg-background/50 rounded-full" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
