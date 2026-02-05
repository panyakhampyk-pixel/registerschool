import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/integrations/firebase/client"; // Import Firebase DB
import { collection, query, where, getDocs } from "firebase/firestore"; // Import Firestore functions
import { toast } from "sonner";
import { Loader2, Lock, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const loginSchema = z.object({
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
});

type LoginFormData = z.infer<typeof loginSchema>;

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const { data } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id)
            .eq("role", "admin")
            .maybeSingle();

          if (data) {
            navigate("/admin");
          }
        }
      }
    );

    // Check localStorage bypass
    if (localStorage.getItem("isAuthenticatedAdmin") === "true") {
      navigate("/admin");
    }

    return () => subscription.unsubscribe();
  }, [navigate]);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@school.com",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      // 1. Dev Mode Bypass with Roles
      const devAccounts: Record<string, string> = {
        "admin@school.com": "super_admin",
        "teacher@school.com": "teacher"
      };

      const email = data.email.trim().toLowerCase();
      const password = data.password.trim();

      console.log("Login Attempt (Dev):", { email, password }); // Debug log

      // 1. Check Hardcoded Dev Accounts
      if (password.toLowerCase() === "admin123" && devAccounts[email]) {
        const role = devAccounts[email];
        localStorage.setItem("isAuthenticatedAdmin", "true");
        localStorage.setItem("userRole", role);
        localStorage.setItem("userEmail", email); // Track recruiter
        localStorage.setItem("userName", "System Admin"); // Default name

        toast.success(`เข้าสู่ระบบสำเร็จ (Role: ${role})`);
        navigate("/admin");
        return;
      }

      // 2. Check Firestore "users" collection (For newly created users in Dev Mode)
      // Note: This matches the "UserManagement" component's logic where we save users.
      const usersRef = collection(db, "users");
      const q = query(
        usersRef,
        where("email", "==", email),
        where("password", "==", password)
      );

      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // User found in Firestore!
        const userData = querySnapshot.docs[0].data();
        const role = userData.role || "teacher"; // Default to teacher if role missing
        const name = userData.name || email;

        localStorage.setItem("isAuthenticatedAdmin", "true");
        localStorage.setItem("userRole", role);
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userName", name);

        toast.success(`เข้าสู่ระบบสำเร็จ (Role: ${role})`);
        navigate("/admin");
        return;
      }

      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          throw new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        }
        throw error;
      }

      if (authData.user) {
        // Fetch role from Supabase
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", authData.user.id)
          .maybeSingle();

        if (!roleData) {
          await supabase.auth.signOut();
          throw new Error("คุณไม่มีสิทธิ์เข้าใช้งานระบบ");
        }

        localStorage.setItem("isAuthenticatedAdmin", "true");
        localStorage.setItem("userRole", roleData.role); // Store the actual role
        toast.success("เข้าสู่ระบบสำเร็จ");
        navigate("/admin");
      }
    } catch (error: any) {
      toast.error(error.message || "เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-primary/5 to-background p-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าหลัก
        </Link>

        <Card className="animate-fade-in glass-card">
          <CardHeader className="text-center">
            <div className="mx-auto mb-6 flex justify-center">
              <img
                src="https://www.ecvc.ac.th/GRADE-ECVE/images/logo.png"
                alt="School Logo"
                className="h-20 w-auto hover:scale-105 transition-transform duration-300"
              />
            </div>

            <CardTitle className="text-2xl font-bold">เข้าสู่ระบบแอดมิน</CardTitle>
            <CardDescription>
              กรอกอีเมลและรหัสผ่านเพื่อเข้าสู่ระบบจัดการ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>อีเมล</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="admin@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>รหัสผ่าน</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full h-11"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      กำลังเข้าสู่ระบบ...
                    </>
                  ) : (
                    "เข้าสู่ระบบ"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
