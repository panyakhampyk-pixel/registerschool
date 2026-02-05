import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { StudentTable } from "@/components/StudentTable";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Shield, User, GraduationCap, LogOut } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserManagement } from "@/components/UserManagement";
import { Button } from "@/components/ui/button";

const Admin = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userRole, setUserRole] = useState<string>("admin");
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      // Check for bypass flag
      const isDevAdmin = localStorage.getItem("isAuthenticatedAdmin") === "true";
      const storedRole = localStorage.getItem("userRole") || "admin";

      if (isDevAdmin) {
        setIsAuthorized(true);
        setUserRole(storedRole);
        setIsLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        navigate("/login");
        return;
      }

      setIsAuthorized(true);
      setUserRole(storedRole); // In real app, fetch from DB again
      setIsLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const isDevAdmin = localStorage.getItem("isAuthenticatedAdmin") === "true";
        if (!session && !isDevAdmin) {
          navigate("/login");
        }
      }
    );

    checkAuth();

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("isAuthenticatedAdmin");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "super_admin": return "ผู้ดูแลระบบสูงสุด";
      case "admin": return "ผู้ดูแลระบบ";
      case "teacher": return "ครู/อาจารย์";
      default: return "ผู้ใช้งาน";
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-8">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">แผงควบคุม</h1>
            <p className="text-muted-foreground">จัดการข้อมูลในระบบ</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium">เข้าสู่ระบบในฐานะ</span>
              <div className="flex items-center gap-1.5 mt-1 bg-primary/10 px-3 py-1 rounded-full">
                {userRole === 'super_admin' ? <Shield className="w-4 h-4 text-primary" /> :
                  userRole === 'teacher' ? <GraduationCap className="w-4 h-4 text-primary" /> :
                    <User className="w-4 h-4 text-primary" />}
                <span className="text-sm font-semibold text-primary">
                  {getRoleLabel(userRole)}
                </span>
              </div>
            </div>
            <Button variant="outline" size="icon" onClick={handleLogout} title="ออกจากระบบ">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Tabs defaultValue="students" className="space-y-6">
          <TabsList>
            <TabsTrigger value="students" className="flex items-center gap-2">
              <User className="w-4 h-4" /> ข้อมูลนักเรียน
            </TabsTrigger>
            {userRole === "super_admin" && (
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Shield className="w-4 h-4" /> จัดการผู้ใช้งาน
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="students" className="space-y-4">
            <StudentTable />
          </TabsContent>

          {userRole === "super_admin" && (
            <TabsContent value="users" className="space-y-4">
              <UserManagement />
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
