import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, CheckCircle, User, Phone, MapPin, GraduationCap, Users } from "lucide-react";

const studentSchema = z.object({
  first_name: z.string().min(1, "กรุณากรอกชื่อ").max(100),
  last_name: z.string().min(1, "กรุณากรอกนามสกุล").max(100),
  nickname: z.string().max(50).optional(),
  birth_date: z.string().optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง").max(255).optional().or(z.literal("")),
  address: z.string().max(500).optional(),
  grade_level: z.string().min(1, "กรุณาเลือกระดับชั้น"),
  parent_name: z.string().max(100).optional(),
  parent_phone: z.string().max(20).optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

const gradeLevels = [
  "อนุบาล 1",
  "อนุบาล 2",
  "อนุบาล 3",
  "ประถมศึกษาปีที่ 1",
  "ประถมศึกษาปีที่ 2",
  "ประถมศึกษาปีที่ 3",
  "ประถมศึกษาปีที่ 4",
  "ประถมศึกษาปีที่ 5",
  "ประถมศึกษาปีที่ 6",
  "มัธยมศึกษาปีที่ 1",
  "มัธยมศึกษาปีที่ 2",
  "มัธยมศึกษาปีที่ 3",
  "มัธยมศึกษาปีที่ 4",
  "มัธยมศึกษาปีที่ 5",
  "มัธยมศึกษาปีที่ 6",
];

export function StudentForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      nickname: "",
      birth_date: "",
      phone: "",
      email: "",
      address: "",
      grade_level: "",
      parent_name: "",
      parent_phone: "",
    },
  });

  const onSubmit = async (data: StudentFormData) => {
    setIsSubmitting(true);
    try {
      const insertData = {
        first_name: data.first_name,
        last_name: data.last_name,
        grade_level: data.grade_level,
        nickname: data.nickname || null,
        phone: data.phone || null,
        email: data.email || null,
        address: data.address || null,
        birth_date: data.birth_date || null,
        parent_name: data.parent_name || null,
        parent_phone: data.parent_phone || null,
      };

      const { error } = await supabase.from("students").insert([insertData]);

      if (error) throw error;

      setIsSuccess(true);
      toast.success("สมัครเรียนสำเร็จ!");
      form.reset();
      
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (error: any) {
      toast.error("เกิดข้อผิดพลาด: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="animate-fade-in glass-card">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
            <CheckCircle className="h-12 w-12 text-success" />
          </div>
          <h3 className="mb-2 text-2xl font-semibold text-foreground">สมัครเรียนสำเร็จ!</h3>
          <p className="text-muted-foreground">ขอบคุณที่สมัครเรียนกับเรา เจ้าหน้าที่จะติดต่อกลับเร็วๆ นี้</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-in glass-card">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold text-foreground">
          ใบสมัครนักเรียน
        </CardTitle>
        <CardDescription>
          กรุณากรอกข้อมูลให้ครบถ้วน เพื่อดำเนินการสมัครเรียน
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* ข้อมูลส่วนตัว */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <User className="h-5 w-5" />
                <h3 className="font-semibold">ข้อมูลส่วนตัว</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <FormField
                  control={form.control}
                  name="first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อ *</FormLabel>
                      <FormControl>
                        <Input placeholder="ชื่อจริง" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>นามสกุล *</FormLabel>
                      <FormControl>
                        <Input placeholder="นามสกุล" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nickname"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อเล่น</FormLabel>
                      <FormControl>
                        <Input placeholder="ชื่อเล่น" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="birth_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>วันเกิด</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="grade_level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ระดับชั้น *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกระดับชั้น" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {gradeLevels.map((level) => (
                            <SelectItem key={level} value={level}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* ข้อมูลติดต่อ */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Phone className="h-5 w-5" />
                <h3 className="font-semibold">ข้อมูลติดต่อ</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เบอร์โทรศัพท์</FormLabel>
                      <FormControl>
                        <Input placeholder="0xx-xxx-xxxx" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>อีเมล</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="example@email.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* ที่อยู่ */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <MapPin className="h-5 w-5" />
                <h3 className="font-semibold">ที่อยู่</h3>
              </div>
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ที่อยู่</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="บ้านเลขที่, ซอย, ถนน, ตำบล/แขวง, อำเภอ/เขต, จังหวัด, รหัสไปรษณีย์"
                        className="min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ข้อมูลผู้ปกครอง */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Users className="h-5 w-5" />
                <h3 className="font-semibold">ข้อมูลผู้ปกครอง</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="parent_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อผู้ปกครอง</FormLabel>
                      <FormControl>
                        <Input placeholder="ชื่อ-นามสกุล ผู้ปกครอง" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="parent_phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เบอร์โทรผู้ปกครอง</FormLabel>
                      <FormControl>
                        <Input placeholder="0xx-xxx-xxxx" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-lg font-medium"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  กำลังส่งข้อมูล...
                </>
              ) : (
                <>
                  <GraduationCap className="mr-2 h-5 w-5" />
                  ส่งใบสมัคร
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
