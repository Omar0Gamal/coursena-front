import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ClipboardList,
  GraduationCap
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const studentLinks = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "My Courses", href: "/student/courses", icon: BookOpen },
];

const teacherLinks = [
  { label: "Overview", href: "/teacher/dashboard", icon: LayoutDashboard },
  { label: "My Courses", href: "/teacher/courses", icon: BookOpen },
  { label: "My Students", href: "/teacher/students", icon: Users },
  { label: "Quizzes", href: "/teacher/quizzes", icon: ClipboardList },
];

const adminLinks = [
  { label: "Admin Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Manage Users", href: "/admin/users", icon: Users },
  { label: "Approvals", href: "/admin/approvals", icon: GraduationCap },
];

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const links = user.role === "STUDENT" ? studentLinks :
                user.role === "TEACHER" ? teacherLinks :
                user.role === "ADMIN" ? adminLinks : [];

  return (
    <aside className="hidden md:flex w-72 flex-col border-r bg-sidebar h-[calc(100vh-80px)] sticky top-20">
      <div className="flex-1 overflow-y-auto py-8 px-6">
        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.href;
            
            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "group flex items-center px-4 py-3 text-sm font-bold rounded-2xl transition-all duration-300",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className={cn(
                  "mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110",
                  isActive ? "text-primary-foreground" : "text-sidebar-foreground/40 group-hover:text-primary"
                )} />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="p-6 border-t border-sidebar-border/50">
        <div className="bg-primary/5 rounded-3xl p-6 relative overflow-hidden group cursor-pointer">
           <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/10 rounded-full group-hover:scale-150 transition-transform duration-700" />
           <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Upgrade Plan</p>
           <p className="text-xs font-bold text-sidebar-foreground/80 leading-relaxed">Unlock advanced analytics and mentorship.</p>
        </div>
      </div>
    </aside>
  );
}
