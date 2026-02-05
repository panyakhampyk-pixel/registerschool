import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { User, Phone, MapPin, Users, CreditCard, Loader2 } from "lucide-react";
import { useState } from "react";

interface Student {
  id: string;
  first_name: string;
  last_name: string;
  nickname: string | null;
  birth_date: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  grade_level: string;
  parent_name: string | null;
  parent_phone: string | null;
  deposit_status: "pending" | "paid";
  tuition_status: "pending" | "paid";
  created_at: string;
  updated_at: string;
}

interface StudentDetailDialogProps {
  student: Student;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (student: Student) => void;
}

export function StudentDetailDialog({
  student,
  open,
  onOpenChange,
  onUpdate,
}: StudentDetailDialogProps) {
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleUpdatePayment = async (
    field: "deposit_status" | "tuition_status",
    newValue: "pending" | "paid"
  ) => {
    setIsUpdating(field);
    try {
      const { data, error } = await supabase
        .from("students")
        .update({ [field]: newValue })
        .eq("id", student.id)
        .select()
        .single();

      if (error) throw error;

      toast.success("อัพเดทสถานะสำเร็จ");
      onUpdate(data);
    } catch (error: any) {
      toast.error("เกิดข้อผิดพลาด: " + error.message);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            รายละเอียดนักเรียน
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* ข้อมูลส่วนตัว */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <User className="h-5 w-5" />
              <h3 className="font-semibold">ข้อมูลส่วนตัว</h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">ชื่อ-นามสกุล</p>
                <p className="font-medium">
                  {student.first_name} {student.last_name}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ชื่อเล่น</p>
                <p className="font-medium">{student.nickname || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">วันเกิด</p>
                <p className="font-medium">{formatDate(student.birth_date)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ระดับชั้น</p>
                <p className="font-medium">{student.grade_level}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* ข้อมูลติดต่อ */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <Phone className="h-5 w-5" />
              <h3 className="font-semibold">ข้อมูลติดต่อ</h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">เบอร์โทรศัพท์</p>
                <p className="font-medium">{student.phone || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">อีเมล</p>
                <p className="font-medium">{student.email || "-"}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* ที่อยู่ */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <MapPin className="h-5 w-5" />
              <h3 className="font-semibold">ที่อยู่</h3>
            </div>
            <p className="font-medium">{student.address || "-"}</p>
          </div>

          <Separator />

          {/* ข้อมูลผู้ปกครอง */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <Users className="h-5 w-5" />
              <h3 className="font-semibold">ข้อมูลผู้ปกครอง</h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">ชื่อผู้ปกครอง</p>
                <p className="font-medium">{student.parent_name || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">เบอร์โทรผู้ปกครอง</p>
                <p className="font-medium">{student.parent_phone || "-"}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* สถานะการชำระเงิน */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <CreditCard className="h-5 w-5" />
              <h3 className="font-semibold">สถานะการชำระเงิน</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-medium">ค่ามัดจำ</p>
                  <Badge
                    className={
                      student.deposit_status === "paid"
                        ? "bg-success text-success-foreground"
                        : "bg-warning text-warning-foreground"
                    }
                  >
                    {student.deposit_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={isUpdating === "deposit_status"}
                  onClick={() =>
                    handleUpdatePayment(
                      "deposit_status",
                      student.deposit_status === "paid" ? "pending" : "paid"
                    )
                  }
                >
                  {isUpdating === "deposit_status" ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {student.deposit_status === "paid"
                    ? "เปลี่ยนเป็น รอชำระ"
                    : "เปลี่ยนเป็น ชำระแล้ว"}
                </Button>
              </div>
              <div className="rounded-lg border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-medium">ค่าเทอม</p>
                  <Badge
                    className={
                      student.tuition_status === "paid"
                        ? "bg-success text-success-foreground"
                        : "bg-warning text-warning-foreground"
                    }
                  >
                    {student.tuition_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={isUpdating === "tuition_status"}
                  onClick={() =>
                    handleUpdatePayment(
                      "tuition_status",
                      student.tuition_status === "paid" ? "pending" : "paid"
                    )
                  }
                >
                  {isUpdating === "tuition_status" ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {student.tuition_status === "paid"
                    ? "เปลี่ยนเป็น รอชำระ"
                    : "เปลี่ยนเป็น ชำระแล้ว"}
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          {/* วันที่สมัคร */}
          <div className="text-sm text-muted-foreground">
            <p>สมัครเมื่อ: {formatDate(student.created_at)}</p>
            <p>อัพเดทล่าสุด: {formatDate(student.updated_at)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
