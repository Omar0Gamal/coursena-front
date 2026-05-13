import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, ShieldCheck, Zap, ArrowRight, Star } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-background">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Star className="h-4 w-4 fill-primary" />
              <span>The #1 E-Learning Platform in Egypt</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
              Master Your Curriculum with <span className="text-primary">Coursena</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
              Connect directly with your favorite teachers, access exclusive lessons, and track your progress all in one place. Built for the modern Egyptian student.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register">
                <Button size="lg" className="h-14 px-8 text-lg rounded-xl shadow-lg shadow-primary/20">
                  Get Started for Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-xl">
                  Log in to Dashboard
                </Button>
              </Link>
            </div>
            
            <div className="mt-12 flex items-center gap-6">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 w-12 rounded-full border-4 border-background bg-muted flex items-center justify-center font-bold text-xs">
                    U{i}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-sm font-bold">Join 50,000+ Students</p>
                <p className="text-xs text-muted-foreground">Across all grades in Egypt</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute top-1/2 -right-64 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10" />
      </section>

      {/* Features Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose Coursena?</h2>
            <p className="text-muted-foreground">Everything you need to succeed in your educational journey, designed for local needs.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={ShieldCheck}
              title="Secure Access"
              description="Unlock premium content using secure vouchers purchased from your physical centers."
            />
            <FeatureCard 
              icon={BookOpen}
              title="Expert Teachers"
              description="Learn from the best educators in Egypt, with content tailored to the national curriculum."
            />
            <FeatureCard 
              icon={Zap}
              title="Fast & Reliable"
              description="Optimized for local connections. Access your lessons anywhere, anytime without lag."
            />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="bg-primary text-primary-foreground rounded-3xl p-12 lg:p-20 relative overflow-hidden shadow-2xl shadow-primary/30">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl lg:text-5xl font-bold mb-6">Ready to start learning?</h2>
              <p className="text-lg opacity-90 mb-10">
                Join the platform that is transforming education in Egypt. Your success is just one click away.
              </p>
              <Link to="/register">
                <Button size="lg" variant="secondary" className="h-14 px-10 text-lg font-bold rounded-xl hover:scale-105 transition-transform">
                  Register Now
                </Button>
              </Link>
            </div>
            
            {/* Background elements */}
            <GraduationCap className="absolute -bottom-10 -left-10 h-64 w-64 opacity-10 rotate-12" />
            <BookOpen className="absolute -top-10 -right-10 h-64 w-64 opacity-10 -rotate-12" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">COURSENA</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 Coursena. All rights reserved. Proudly made in Egypt.
          </p>
          <div className="flex gap-6 text-sm font-medium">
            <Link to="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link to="#" className="hover:text-primary transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
