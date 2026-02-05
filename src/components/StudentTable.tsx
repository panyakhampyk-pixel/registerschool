import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StudentDetailDialog } from "@/components/StudentDetailDialog";
import { Eye, Printer, Loader2, Users, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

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

export function StudentTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (error: any) {
      toast.error("ไม่สามารถโหลดข้อมูลได้: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };

  const handlePrint = (student: Student) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const formatDate = (dateStr: string | null) => {
      if (!dateStr) return "-";
      return new Date(dateStr).toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    };

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>ใบสมัครนักเรียน - ${student.first_name} ${student.last_name}</title>
        <style>
          body { font-family: 'Prompt', sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          h1 { text-align: center; color: #1e40af; margin-bottom: 30px; }
          .section { margin-bottom: 20px; }
          .section-title { font-weight: bold; color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 5px; margin-bottom: 10px; }
          .row { display: flex; margin-bottom: 8px; }
          .label { width: 150px; font-weight: 500; color: #666; }
          .value { flex: 1; }
          .status { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 14px; }
          .paid { background: #dcfce7; color: #166534; }
          .pending { background: #fef3c7; color: #92400e; }
          @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <h1>ใบสมัครนักเรียน</h1>
        
        <div class="section">
          <div class="section-title">ข้อมูลส่วนตัว</div>
          <div class="row"><span class="label">ชื่อ-นามสกุล:</span><span class="value">${student.first_name} ${student.last_name}</span></div>
          <div class="row"><span class="label">ชื่อเล่น:</span><span class="value">${student.nickname || "-"}</span></div>
          <div class="row"><span class="label">วันเกิด:</span><span class="value">${formatDate(student.birth_date)}</span></div>
          <div class="row"><span class="label">ระดับชั้น:</span><span class="value">${student.grade_level}</span></div>
        </div>

        <div class="section">
          <div class="section-title">ข้อมูลติดต่อ</div>
          <div class="row"><span class="label">เบอร์โทรศัพท์:</span><span class="value">${student.phone || "-"}</span></div>
          <div class="row"><span class="label">อีเมล:</span><span class="value">${student.email || "-"}</span></div>
          <div class="row"><span class="label">ที่อยู่:</span><span class="value">${student.address || "-"}</span></div>
        </div>

        <div class="section">
          <div class="section-title">ข้อมูลผู้ปกครอง</div>
          <div class="row"><span class="label">ชื่อผู้ปกครอง:</span><span class="value">${student.parent_name || "-"}</span></div>
          <div class="row"><span class="label">เบอร์โทร:</span><span class="value">${student.parent_phone || "-"}</span></div>
        </div>

        <div class="section">
          <div class="section-title">สถานะการชำระเงิน</div>
          <div class="row"><span class="label">ค่ามัดจำ:</span><span class="value"><span class="status ${student.deposit_status}">${student.deposit_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}</span></span></div>
          <div class="row"><span class="label">ค่าเทอม:</span><span class="value"><span class="status ${student.tuition_status}">${student.tuition_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}</span></span></div>
        </div>

        <div class="section">
          <div class="section-title">วันที่สมัคร</div>
          <div class="row"><span class="label">วันที่:</span><span class="value">${formatDate(student.created_at)}</span></div>
        </div>

        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleUpdateStudent = async (updatedStudent: Student) => {
    setStudents(students.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const stats = {
    total: students.length,
    depositPaid: students.filter(s => s.deposit_status === "paid").length,
    tuitionPaid: students.filter(s => s.tuition_status === "paid").length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">นักเรียนทั้งหมด</p>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
              <CheckCircle className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ชำระค่ามัดจำแล้ว</p>
              <p className="text-2xl font-bold text-foreground">{stats.depositPaid}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
              <CheckCircle className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ชำระค่าเทอมแล้ว</p>
              <p className="text-2xl font-bold text-foreground">{stats.tuitionPaid}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>รายชื่อนักเรียน</CardTitle>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Users className="mx-auto mb-4 h-12 w-12 opacity-50" />
              <p>ยังไม่มีนักเรียนสมัครเข้ามา</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ชื่อ-นามสกุล</TableHead>
                    <TableHead>ระดับชั้น</TableHead>
                    <TableHead>เบอร์โทร</TableHead>
                    <TableHead className="text-center">ค่ามัดจำ</TableHead>
                    <TableHead className="text-center">ค่าเทอม</TableHead>
                    <TableHead className="text-right">การจัดการ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id} className="animate-fade-in">
                      <TableCell className="font-medium">
                        {student.first_name} {student.last_name}
                        {student.nickname && (
                          <span className="ml-1 text-muted-foreground">
                            ({student.nickname})
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{student.grade_level}</TableCell>
                      <TableCell>{student.phone || "-"}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={student.deposit_status === "paid" ? "default" : "secondary"}
                          className={
                            student.deposit_status === "paid"
                              ? "bg-success text-success-foreground"
                              : "bg-warning text-warning-foreground"
                          }
                        >
                          {student.deposit_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={student.tuition_status === "paid" ? "default" : "secondary"}
                          className={
                            student.tuition_status === "paid"
                              ? "bg-success text-success-foreground"
                              : "bg-warning text-warning-foreground"
                          }
                        >
                          {student.tuition_status === "paid" ? "ชำระแล้ว" : "รอชำระ"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewStudent(student)}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            ดู
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePrint(student)}
                          >
                            <Printer className="mr-1 h-4 w-4" />
                            ปริ้น
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedStudent && (
        <StudentDetailDialog
          student={selectedStudent}
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onUpdate={handleUpdateStudent}
        />
      )}
    </div>
  );
}
