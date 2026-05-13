import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, ShieldCheck, Zap, ArrowRight, Star, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 lg:pt-32 lg:pb-40 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 -skew-x-12 translate-x-1/4 -z-10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[120px] -z-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse delay-700" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white dark:bg-primary/20 border border-primary/10 shadow-sm text-primary text-sm font-semibold tracking-wide animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                <span>The Future of Learning in Egypt</span>
              </div>
              
              <h1 className="text-balance leading-[1.1] animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
                Master Your Future with <span className="text-primary italic">Coursena</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-xl leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                A premium educational ecosystem connecting Egypt's top educators with ambitious students. Professional, accessible, and results-driven.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-400">
                <Link to="/register">
                  <Button size="lg" className="h-16 px-10 text-lg rounded-2xl shadow-xl shadow-primary/25 hover:scale-[1.02] transition-all active:scale-95 group">
                    Start Your Journey
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="h-16 px-10 text-lg rounded-2xl border-primary/20 hover:bg-primary/5 transition-all">
                    Student Portal
                  </Button>
                </Link>
              </div>
              
              <div className="pt-8 flex flex-wrap items-center gap-10 opacity-70">
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-bold">50k+</span>
                  <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">Students</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-bold">200+</span>
                  <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">Educators</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-bold">98%</span>
                  <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">Satisfaction</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative animate-in fade-in zoom-in duration-1000 delay-500">
               {/* Abstract SVG Illustration */}
               <div className="relative aspect-square w-full max-w-md mx-auto">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-3xl rotate-6 blur-2xl opacity-20" />
                  <div className="relative bg-card border shadow-2xl rounded-[2.5rem] p-8 h-full flex flex-col justify-center overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full translate-y-1/2 -translate-x-1/2" />
                    
                    <div className="space-y-6 relative z-10">
                      <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <GraduationCap className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-3xl font-bold leading-tight">Your Education, <br /> Reimagined.</h3>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                          <span className="text-sm font-medium">Verified Expert Teachers</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                          <span className="text-sm font-medium">Interactive Video Lessons</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                          <span className="text-sm font-medium">Real-time Progress Tracking</span>
                        </div>
                      </div>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <div className="border-y bg-white/50 backdrop-blur-sm py-10 overflow-hidden">
        <div className="container mx-auto px-6">
          <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-8">Trusted by students from</p>
          <div className="flex flex-wrap justify-center gap-x-16 gap-y-8 grayscale opacity-50 contrast-125">
             <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter">EL-REHAB</div>
             <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter">MADINATY</div>
             <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter">MAADI</div>
             <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter">ZAMALEK</div>
             <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter">OCTOBER</div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-accent/5 rounded-full blur-[100px] -z-10" />
        
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <div className="max-w-xl space-y-4">
              <h2 className="text-balance">Educational excellence through innovation.</h2>
              <p className="text-lg text-muted-foreground">We've built Coursena with a focus on usability, speed, and content quality.</p>
            </div>
            <Link to="/register">
              <Button variant="link" className="group text-primary font-bold text-lg p-0 h-auto">
                Explore all features
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={ShieldCheck}
              title="Secure Access"
              description="Unlock premium content using secure vouchers purchased from your local centers. Private and safe."
              color="indigo"
            />
            <FeatureCard 
              icon={BookOpen}
              title="Expert Teachers"
              description="Learn from the top 1% of educators in Egypt, with content tailored to the national curriculum."
              color="teal"
            />
            <FeatureCard 
              icon={Zap}
              title="Performance"
              description="Optimized for local Egyptian connections. Access your lessons anywhere, anytime without buffering."
              color="orange"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="relative bg-primary rounded-[3rem] p-12 lg:p-24 overflow-hidden shadow-2xl shadow-primary/40">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-[40%] h-full bg-white/5 skew-x-12 translate-x-1/4" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-accent/10 rounded-full blur-[100px]" />
            
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8 text-center lg:text-left">
                <h2 className="text-primary-foreground leading-tight">Join the evolution <br /> of learning.</h2>
                <p className="text-xl text-primary-foreground/80 max-w-md mx-auto lg:mx-0">
                  Ready to transform your academic performance? Registration takes less than 30 seconds.
                </p>
                <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
                  <Link to="/register">
                    <Button size="lg" variant="secondary" className="h-16 px-12 text-lg font-bold rounded-2xl hover:scale-105 transition-transform active:scale-95">
                      Register Now
                    </Button>
                  </Link>
                </div>
              </div>
              
              <div className="hidden lg:flex justify-end relative">
                <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/10 max-w-sm rotate-2 hover:rotate-0 transition-transform duration-500">
                   <div className="flex items-center gap-4 mb-6">
                      <div className="h-12 w-12 rounded-full bg-white/20" />
                      <div>
                        <div className="h-3 w-32 bg-white/40 rounded-full mb-2" />
                        <div className="h-2 w-20 bg-white/20 rounded-full" />
                      </div>
                   </div>
                   <div className="space-y-3">
                      <div className="h-4 w-full bg-white/20 rounded-full" />
                      <div className="h-4 w-[90%] bg-white/20 rounded-full" />
                      <div className="h-4 w-[75%] bg-white/15 rounded-full" />
                   </div>
                   <div className="mt-8 pt-8 border-t border-white/10 flex justify-between">
                      <div className="h-8 w-8 bg-white/20 rounded-lg" />
                      <div className="h-8 w-24 bg-accent rounded-lg shadow-lg shadow-accent/20" />
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t bg-muted/10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:col-span-4 gap-12 mb-20">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-8 w-8 text-primary" />
                <span className="font-bold text-2xl tracking-tighter">COURSENA</span>
              </div>
              <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
                Elevating the educational standard in Egypt through cutting-edge technology and premium content.
              </p>
            </div>
            
            <div className="space-y-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Platform</h4>
              <ul className="space-y-4 text-sm font-medium text-muted-foreground">
                <li><Link to="/login" className="hover:text-primary transition-colors">Student Login</Link></li>
                <li><Link to="/register" className="hover:text-primary transition-colors">Registration</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Teacher Catalog</Link></li>
              </ul>
            </div>
            
            <div className="space-y-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Company</h4>
              <ul className="space-y-4 text-sm font-medium text-muted-foreground">
                <li><Link to="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link to="#" className="hover:text-primary transition-colors">Support</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-10 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              © 2026 Coursena. Built with precision in Cairo.
            </p>
            <div className="flex gap-4">
               {/* Social placeholders */}
               <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center hover:bg-primary hover:text-white transition-all cursor-pointer">
                 <Zap className="h-4 w-4" />
               </div>
               <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center hover:bg-primary hover:text-white transition-all cursor-pointer">
                 <Star className="h-4 w-4" />
               </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, color }) {
  const colorMap = {
    indigo: "bg-primary/10 text-primary border-primary/10",
    teal: "bg-accent/10 text-accent border-accent/10",
    orange: "bg-orange-500/10 text-orange-500 border-orange-500/10"
  };

  return (
    <div className="group bg-card p-10 rounded-3xl border shadow-sm hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-500">
      <div className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 ${colorMap[color] || colorMap.indigo}`}>
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-2xl font-bold mb-4 tracking-tight">{title}</h3>
      <p className="text-muted-foreground leading-relaxed text-balance">{description}</p>
    </div>
  );
}
