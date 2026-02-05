
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, LogIn, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";

export function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  const checkAdminRole = async (userId: string) => {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    setIsAdmin(!!data);
  };

  useEffect(() => {
    // Check for bypass flag
    const isDevAdmin = localStorage.getItem("isAuthenticatedAdmin") === "true";
    if (isDevAdmin) {
      setUser({ id: "dev-admin", email: "admin@school.com" } as User);
      setIsAdmin(true);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          setTimeout(() => {
            checkAdminRole(session.user.id);
          }, 0);
        } else {
          // Keep admin state if bypass is active
          const isDev = localStorage.getItem("isAuthenticatedAdmin") === "true";
          if (isDev) {
            setUser({ id: "dev-admin", email: "admin@school.com" } as User);
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);

      const isDev = localStorage.getItem("isAuthenticatedAdmin") === "true";
      if (isDev) {
        setUser({ id: "dev-admin", email: "admin@school.com" } as User);
        setIsAdmin(true);
      } else {
        setUser(session?.user ?? null);
        if (session?.user) {
          checkAdminRole(session.user.id);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem("isAuthenticatedAdmin");
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <img
            src="https://www.ecvc.ac.th/GRADE-ECVE/images/logo.png"
            alt="School Logo"
            className="h-10 w-auto"
          />
          <span className="text-xl font-semibold text-foreground">ระบบรับสมัครนักเรียน</span>
        </Link>

        <div className="flex items-center gap-4">
          {user && isAdmin ? (
            <>
              <Link to="/admin">
                <Button variant="ghost" size="sm">
                  แผงควบคุม
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                ออกจากระบบ
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="default" size="sm" className="gap-2">
                <LogIn className="h-4 w-4" />
                เข้าสู่ระบบแอดมิน
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
