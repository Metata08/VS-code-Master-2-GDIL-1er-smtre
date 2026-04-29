import { Button } from "@/components/ui/button";
import { Sprout, Menu, X } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border shadow-soft">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center shadow-soft">
              <Sprout className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">G5 Agricole</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#profils" className="text-foreground hover:text-primary transition-smooth">
              Profils
            </a>
            <a href="#fonctionnement" className="text-foreground hover:text-primary transition-smooth">
              Comment ça marche
            </a>
            <a href="#fonctionnalites" className="text-foreground hover:text-primary transition-smooth">
              Fonctionnalités
            </a>
            <a href="#contact" className="text-foreground hover:text-primary transition-smooth">
              Contact
            </a>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            <Button variant="ghost">
              Se connecter
            </Button>
            <Button variant="hero">
              S'inscrire
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-smooth"
          >
            {isOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border animate-in slide-in-from-top-4 duration-300">
            <div className="flex flex-col gap-4">
              <a 
                href="#profils" 
                className="text-foreground hover:text-primary transition-smooth py-2"
                onClick={() => setIsOpen(false)}
              >
                Profils
              </a>
              <a 
                href="#fonctionnement" 
                className="text-foreground hover:text-primary transition-smooth py-2"
                onClick={() => setIsOpen(false)}
              >
                Comment ça marche
              </a>
              <a 
                href="#fonctionnalites" 
                className="text-foreground hover:text-primary transition-smooth py-2"
                onClick={() => setIsOpen(false)}
              >
                Fonctionnalités
              </a>
              <a 
                href="#contact" 
                className="text-foreground hover:text-primary transition-smooth py-2"
                onClick={() => setIsOpen(false)}
              >
                Contact
              </a>
              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                <Button variant="ghost" className="w-full">
                  Se connecter
                </Button>
                <Button variant="hero" className="w-full">
                  S'inscrire
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
