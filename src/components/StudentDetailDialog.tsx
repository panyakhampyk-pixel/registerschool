import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { db } from "@/integrations/firebase/client";
import { doc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { User, Phone, MapPin, Users, CreditCard, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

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
  deposit_amount?: number;
  deposit_remaining?: number;
  tuition_status: "pending" | "paid";
  tuition_amount?: number;
  tuition_remaining?: number;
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
  const [formData, setFormData] = useState({
    deposit_status: student.deposit_status,
    deposit_amount: student.deposit_amount?.toString() || "",
    deposit_remaining: student.deposit_remaining?.toString() || "",
    tuition_status: student.tuition_status,
    tuition_amount: student.tuition_amount?.toString() || "",
    tuition_remaining: student.tuition_remaining?.toString() || "",
  });

  useEffect(() => {
    setFormData({
      deposit_status: student.deposit_status,
      deposit_amount: student.deposit_amount?.toString() || "",
      deposit_remaining: student.deposit_remaining?.toString() || "",
      tuition_status: student.tuition_status,
      tuition_amount: student.tuition_amount?.toString() || "",
      tuition_remaining: student.tuition_remaining?.toString() || "",
    });
  }, [student]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSavePayment = async (type: "deposit" | "tuition") => {
    setIsUpdating(type);
    try {
      const updates = type === "deposit"
        ? {
          deposit_status: formData.deposit_status,
          deposit_amount: formData.deposit_amount ? Number(formData.deposit_amount) : null,
          deposit_remaining: formData.deposit_remaining ? Number(formData.deposit_remaining) : null,
        }
        : {
          tuition_status: formData.tuition_status,
          tuition_amount: formData.tuition_amount ? Number(formData.tuition_amount) : null,
          tuition_remaining: formData.tuition_remaining ? Number(formData.tuition_remaining) : null,
        };

      const studentRef = doc(db, "students", student.id);
      await updateDoc(studentRef, updates);

      toast.success("อัพเดทสถานะสำเร็จ");
      onUpdate({ ...student, ...updates });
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
              <div className="rounded-lg border border-border p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">ค่ามัดจำ</p>
                  <Button
                    variant={formData.deposit_status === "paid" ? "default" : "outline"}
                    size="sm"
                    className={formData.deposit_status === "paid" ? "bg-success hover:bg-success/90" : ""}
                    onClick={() => setFormData(prev => ({ ...prev, deposit_status: prev.deposit_status === "paid" ? "pending" : "paid" }))}
                  >
                    {formData.deposit_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}
                  </Button>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">จำนวนเงินที่ชำระ</p>
                  <Input
                    type="number"
                    value={formData.deposit_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, deposit_amount: e.target.value }))}
                    placeholder="ระบุจำนวนเงิน"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">ค้างชำระ</p>
                  <Input
                    type="number"
                    value={formData.deposit_remaining}
                    onChange={(e) => setFormData(prev => ({ ...prev, deposit_remaining: e.target.value }))}
                    placeholder="ระบุยอดคงเหลือ"
                  />
                </div>
                <Button
                  className="w-full"
                  disabled={isUpdating === "deposit"}
                  onClick={() => handleSavePayment("deposit")}
                >
                  {isUpdating === "deposit" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  บันทึกข้อมูลค่ามัดจำ
                </Button>
              </div>

              <div className="rounded-lg border border-border p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">ค่าเทอม</p>
                  <Button
                    variant={formData.tuition_status === "paid" ? "default" : "outline"}
                    size="sm"
                    className={formData.tuition_status === "paid" ? "bg-success hover:bg-success/90" : ""}
                    onClick={() => setFormData(prev => ({ ...prev, tuition_status: prev.tuition_status === "paid" ? "pending" : "paid" }))}
                  >
                    {formData.tuition_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}
                  </Button>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">จำนวนเงินที่ชำระ</p>
                  <Input
                    type="number"
                    value={formData.tuition_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, tuition_amount: e.target.value }))}
                    placeholder="ระบุจำนวนเงิน"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">ค้างชำระ</p>
                  <Input
                    type="number"
                    value={formData.tuition_remaining}
                    onChange={(e) => setFormData(prev => ({ ...prev, tuition_remaining: e.target.value }))}
                    placeholder="ระบุยอดคงเหลือ"
                  />
                </div>
                <Button
                  className="w-full"
                  disabled={isUpdating === "tuition"}
                  onClick={() => handleSavePayment("tuition")}
                >
                  {isUpdating === "tuition" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  บันทึกข้อมูลค่าเทอม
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
