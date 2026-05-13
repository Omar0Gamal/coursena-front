import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GraduationCap, LogOut, User, MessageSquare } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getDashboardPath = () => {
    if (!user) return "/";
    const role = user.role?.toUpperCase();
    if (role === "STUDENT") return "/student/dashboard";
    if (role === "TEACHER") return "/teacher/dashboard";
    if (role === "ADMIN") return "/admin/dashboard";
    return "/";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b glass">
      <div className="container flex h-20 items-center justify-between mx-auto px-6">
        <div className="flex items-center gap-2">
          <Link to={getDashboardPath()} className="flex items-center space-x-2 group">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center group-hover:rotate-6 transition-transform">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="inline-block font-black text-2xl tracking-tighter">
              COURSENA
            </span>
          </Link>
        </div>

        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-2 md:gap-4">
                <Link to={getDashboardPath()}>
                  <Button variant="ghost" className="text-sm font-medium">
                    Dashboard
                  </Button>
                </Link>
                
                {user.role === "ADMIN" && (
                  <Link to="/admin/approvals" className="hidden md:block text-sm font-medium hover:text-primary">
                    Approvals
                  </Link>
                )}

                {user.role === "TEACHER" && (
                  <>
                    <Link to="/teacher/courses" className="hidden md:block text-sm font-medium hover:text-primary">
                      Courses
                    </Link>
                    <Link to="/messages" className="hidden md:block text-sm font-medium hover:text-primary">
                      Messages
                    </Link>
                  </>
                )}
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatarUrl} alt={user.name} />
                      <AvatarFallback>{user.name?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/messages")}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    <span>Messages</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
