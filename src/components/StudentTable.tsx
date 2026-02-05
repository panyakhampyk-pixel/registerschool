
import { useEffect, useState } from "react";
import { db } from "@/integrations/firebase/client";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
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
  // Personal Info
  prefix?: string;
  first_name: string;
  last_name: string;
  nickname: string | null;
  id_card?: string;
  birth_date: string | null;
  birthplace?: string;
  ethnicity?: string;
  nationality?: string;
  religion?: string;
  weight?: string;
  height?: string;
  disease?: string;

  // Contact
  phone: string | null;
  email: string | null;
  address: string | null;
  registered_address?: string;
  current_address?: string;

  // Parents
  father_name?: string;
  father_id_card?: string;
  father_age?: string;
  father_occupation?: string;
  father_phone?: string;

  mother_name?: string;
  mother_id_card?: string;
  mother_age?: string;
  mother_occupation?: string;
  mother_phone?: string;

  parents_status?: string;

  // Guardian
  guardian_name?: string;
  guardian_id_card?: string;
  guardian_age?: string;
  guardian_occupation?: string;
  guardian_relation?: string;
  guardian_phone?: string;
  guardian_address?: string;

  // Family
  siblings_count?: string;
  siblings_male?: string;
  siblings_female?: string;

  // Education
  old_school?: string;
  old_school_location?: string;
  gpa?: string;
  graduated_year?: string;
  education_level?: string;
  apply_level?: string;

  // Documents
  doc_house_registration?: boolean;
  doc_id_card?: boolean;
  doc_education?: boolean;
  doc_photo?: boolean;
  doc_name_change?: boolean;

  // Payment & Status
  grade_level: string;
  parent_name: string | null;
  parent_phone: string | null;
  payment_method?: string;
  payment_amount?: string;
  receiver_name?: string;
  deposit_status: "pending" | "paid";
  deposit_amount?: number;
  deposit_remaining?: number;
  tuition_status: "pending" | "paid";
  tuition_amount?: number;
  tuition_remaining?: number;

  // Signature
  // Signature
  parent_signature_name?: string;

  recruiter_name?: string; // Track who recruited

  created_at: any;
  updated_at: any;
}

export function StudentTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchStudents = async () => {
    try {
      const q = query(collection(db, "students"), orderBy("created_at", "desc"));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Student[];

      // Filter based on Role
      const userRole = localStorage.getItem("userRole");
      const userEmail = localStorage.getItem("userEmail");
      const userName = localStorage.getItem("userName");

      if (userRole === "teacher") {
        // Teachers only see their own recruits
        const myStudents = data.filter(student =>
          student.recruiter_name === userName ||
          student.recruiter_name === userEmail
        );
        setStudents(myStudents);
      } else {
        // Admins see everyone
        setStudents(data);
      }
    } catch (error: any) {
      console.error("Error fetching documents: ", error);
      if (error.code === 'permission-denied' || error.message.includes('permission')) {
        toast.error("ไม่สามารถโหลดข้อมูลได้: สิทธิ์การเข้าถึงถูกปฏิเสธ (กรุณาตั้งค่า Firestore Security Rules)", {
          duration: 10000, // Show longer
        });
      } else {
        toast.error("ไม่สามารถโหลดข้อมูลได้: " + error.message);
      }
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

    // For Firestore timestamps
    const formatTimestamp = (timestamp: any) => {
      if (!timestamp) return "-";
      if (timestamp.toDate) {
        return formatDate(timestamp.toDate());
      }
      return formatDate(timestamp);
    };

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>ใบสมัครนักเรียน - ${student.first_name} ${student.last_name}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600&display=swap');
          
          @page {
            size: A4;
            margin: 20mm;
          }
          
          body { 
            font-family: 'Prompt', sans-serif; 
            padding: 20px; 
            width: 100%;
            box-sizing: border-box;
            color: #333; 
            line-height: 1.4; 
            font-size: 14px;
          }
          
          h1 { text-align: center; color: #000; margin-bottom: 20px; font-size: 22px; margin-top: 0; }
          .header-info { text-align: right; margin-bottom: 20px; font-size: 12px; }
          .section { margin-bottom: 12px; border: 1px solid #000; padding: 10px; border-radius: 4px; }
          .section-title { 
            font-weight: bold; 
            color: #000; 
            border-bottom: 1px solid #000; 
            padding-bottom: 5px; 
            margin-bottom: 8px; 
            font-size: 16px; 
            background-color: #f0f0f0; 
            padding: 5px 10px; 
            margin: -10px -10px 8px -10px; 
            border-top-left-radius: 3px; 
            border-top-right-radius: 3px; 
            -webkit-print-color-adjust: exact;
          }
          .row { display: flex; flex-wrap: wrap; margin-bottom: 4px; align-items: baseline; }
          .col { flex: 1; min-width: 150px; display: flex; margin-right: 15px; margin-bottom: 4px; }
          .label { font-weight: 600; color: #000; margin-right: 5px; white-space: nowrap; font-size: 13px; }
          .value { border-bottom: 1px dotted #666; flex: 1; padding-left: 5px; min-height: 20px; color: #000; font-weight: 500;}
          .status { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; border: 1px solid #000; }
          
          .signature-section { 
            margin-top: 30px; 
            display: flex; 
            justify-content: space-around; 
            page-break-inside: avoid; 
          }
          .signature-box { text-align: center; width: 40%; }
          .signature-line { border-bottom: 1px solid #000; margin: 30px 10px 5px 10px; height: 1px; }
          .page-break { page-break-before: always; }
          
          @media print { 
            body { margin: 0; padding: 0; } 
            .section { page-break-inside: avoid; border: 1px solid #000; break-inside: avoid; }
            .section-title { background-color: #ddd !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page-break { page-break-before: always; }
          }
        </style>
      </head>
      <body>
        <div style="position: relative; text-align: center; margin-bottom: 10px; min-height: 100px;">
           <div style="position: absolute; right: 0; top: 0; width: 3cm; height: 4cm; border: 1px solid #000; display: flex; align-items: center; justify-content: center; font-size: 12px; line-height: 1.2;">
                รูปถ่าย<br>
                1.5 นิ้ว
            </div>
          <img src="https://www.ecvc.ac.th/GRADE-ECVE/images/logo.png" alt="School Logo" style="height: 80px; width: auto;">
        </div>
        <h1>ใบสมัครนักเรียน</h1>
        <div style="text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px; margin-top: -15px;">วิทยาลัยอาชีวศึกษาเอกปัญญาหริภุญชัย</div>
        <div class="header-info">วันที่สมัคร: ${formatTimestamp(student.created_at)}</div>
        
        <div class="section">
          <div class="section-title">1. ข้อมูลผู้สมัคร / นักเรียน</div>
          <div class="row">
            <div class="col" style="flex: 0 0 100px;"><span class="label">คำนำหน้า:</span><span class="value">${student.prefix === 'child_boy' ? 'ด.ช.' : student.prefix === 'child_girl' ? 'ด.ญ.' : student.prefix === 'mr' ? 'นาย' : student.prefix === 'ms' ? 'น.ส.' : '-'}</span></div>
            <div class="col"><span class="label">ชื่อ:</span><span class="value">${student.first_name}</span></div>
            <div class="col"><span class="label">นามสกุล:</span><span class="value">${student.last_name}</span></div>
          </div>
          <div class="row">
            <div class="col"><span class="label">เลขบัตรประชาชน:</span><span class="value">${student.id_card || "-"}</span></div>
            <div class="col"><span class="label">วันเกิด:</span><span class="value">${formatDate(student.birth_date)}</span></div>
            <div class="col"><span class="label">สถานที่เกิด:</span><span class="value">${student.birthplace || "-"}</span></div>
          </div>
          <div class="row">
            <div class="col"><span class="label">เชื้อชาติ:</span><span class="value">${student.ethnicity || "-"}</span></div>
            <div class="col"><span class="label">สัญชาติ:</span><span class="value">${student.nationality || "-"}</span></div>
            <div class="col"><span class="label">ศาสนา:</span><span class="value">${student.religion || "-"}</span></div>
          </div>
          <div class="row">
             <div class="col"><span class="label">น้ำหนัก:</span><span class="value">${student.weight || "-"} กก.</span></div>
             <div class="col"><span class="label">ส่วนสูง:</span><span class="value">${student.height || "-"} ซม.</span></div>
             <div class="col" style="flex: 2;"><span class="label">โรคประจำตัว:</span><span class="value">${student.disease || "ไม่มี"}</span></div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">2. ที่อยู่และการติดต่อ</div>
          <div class="row">
            <div class="col" style="flex: 100%;"><span class="label">ที่อยู่ตามทะเบียนบ้าน:</span><span class="value">${student.registered_address || "-"}</span></div>
          </div>
          <div class="row">
            <div class="col" style="flex: 100%;"><span class="label">ที่อยู่ปัจจุบัน:</span><span class="value">${student.current_address || "-"}</span></div>
          </div>
          <div class="row">
            <div class="col"><span class="label">เบอร์โทรศัพท์มือถือ:</span><span class="value">${student.phone || "-"}</span></div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">3. ข้อมูลบิดา–มารดา</div>
          <div style="margin-bottom: 10px;">
            <div style="font-weight:bold; margin-bottom:5px;">ข้อมูลบิดา</div>
            <div class="row">
                <div class="col" style="flex:2;"><span class="label">ชื่อ-สกุล:</span><span class="value">${student.father_name || "-"}</span></div>
                <div class="col"><span class="label">เลขบัตรฯ:</span><span class="value">${student.father_id_card || "-"}</span></div>
            </div>
            <div class="row">
                <div class="col"><span class="label">อายุ:</span><span class="value">${student.father_age || "-"} ปี</span></div>
                <div class="col"><span class="label">เบอร์โทร:</span><span class="value">${student.father_phone || "-"}</span></div>
                <div class="col" style="flex:2;"><span class="label">อาชีพ:</span><span class="value">${student.father_occupation || "-"}</span></div>
            </div>
          </div>
          <div>
            <div style="font-weight:bold; margin-bottom:5px;">ข้อมูลมารดา</div>
            <div class="row">
                <div class="col" style="flex:2;"><span class="label">ชื่อ-สกุล:</span><span class="value">${student.mother_name || "-"}</span></div>
                <div class="col"><span class="label">เลขบัตรฯ:</span><span class="value">${student.mother_id_card || "-"}</span></div>
            </div>
             <div class="row">
                <div class="col"><span class="label">อายุ:</span><span class="value">${student.mother_age || "-"} ปี</span></div>
                <div class="col"><span class="label">เบอร์โทร:</span><span class="value">${student.mother_phone || "-"}</span></div>
                <div class="col" style="flex:2;"><span class="label">อาชีพ:</span><span class="value">${student.mother_occupation || "-"}</span></div>
            </div>
          </div>
          <div class="row" style="margin-top: 10px;">
             <div class="col"><span class="label">สถานภาพบิดา-มารดา:</span><span class="value">
             ${student.parents_status === 'together' ? 'อยู่ด้วยกัน' : student.parents_status === 'separated' ? 'แยกกันอยู่' : student.parents_status === 'divorced' ? 'หย่าร้าง' : student.parents_status === 'father_deceased' ? 'บิดาถึงแก่กรรม' : student.parents_status === 'mother_deceased' ? 'มารดาถึงแก่กรรม' : '-'}
             </span></div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">4. ข้อมูลผู้ปกครอง</div>
          <div class="row">
            <div class="col" style="flex:2;"><span class="label">ชื่อ-สกุล:</span><span class="value">${student.guardian_name || "-"}</span></div>
            <div class="col"><span class="label">ความสัมพันธ์:</span><span class="value">${student.guardian_relation || "-"}</span></div>
          </div>
           <div class="row">
            <div class="col"><span class="label">เลขบัตรฯ:</span><span class="value">${student.guardian_id_card || "-"}</span></div>
            <div class="col"><span class="label">อายุ:</span><span class="value">${student.guardian_age || "-"} ปี</span></div>
            <div class="col"><span class="label">เบอร์โทร:</span><span class="value">${student.guardian_phone || "-"}</span></div>
          </div>
          <div class="row">
            <div class="col" style="flex:100%;"><span class="label">อาชีพ:</span><span class="value">${student.guardian_occupation || "-"}</span></div>
          </div>
           <div class="row">
            <div class="col" style="flex:100%;"><span class="label">ที่อยู่:</span><span class="value">${student.guardian_address || "-"}</span></div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">5. ข้อมูลครอบครัว</div>
          <div class="row">
            <div class="col"><span class="label">จำนวนพี่น้องรวมตัวเอง:</span><span class="value">${student.siblings_count || "-"} คน</span></div>
            <div class="col"><span class="label">ชาย:</span><span class="value">${student.siblings_male || "-"} คน</span></div>
            <div class="col"><span class="label">หญิง:</span><span class="value">${student.siblings_female || "-"} คน</span></div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">6. ข้อมูลการศึกษาเดิม</div>
          <div class="row">
             <div class="col" style="flex:2;"><span class="label">โรงเรียนเดิม:</span><span class="value">${student.old_school || "-"}</span></div>
             <div class="col"><span class="label">ที่ตั้ง:</span><span class="value">${student.old_school_location || "-"}</span></div>
          </div>
          <div class="row">
             <div class="col"><span class="label">GPA:</span><span class="value">${student.gpa || "-"}</span></div>
             <div class="col"><span class="label">ปีที่จบ:</span><span class="value">${student.graduated_year || "-"}</span></div>
             <div class="col"><span class="label">วุฒิ:</span><span class="value">${student.education_level || "-"}</span></div>
          </div>
           <div class="row">
             <div class="col" style="flex:100%;"><span class="label">ระดับ/สาขาที่สมัคร:</span><span class="value">${student.apply_level || "-"}</span></div>
          </div>
        </div>

        <div class="signature-section">
          <div class="signature-box">
             <div class="signature-line"></div>
             <div>ลงชื่อ ผู้สมัคร</div>
             <div>(${student.first_name} ${student.last_name})</div>
          </div>
          <div class="signature-box">
             <div class="signature-line"></div>
             <div>ลงชื่อ ผู้ปกครอง</div>
             <div>(${student.parent_signature_name || "................................................"})</div>
          </div>
        </div>

        <div class="page-break"></div>

        <div style="padding: 20px;">
            <div style="font-weight: bold; text-align: center; margin-bottom: 20px; font-size: 16pt;">สำหรับเจ้าหน้าที่รับสมัคร</div>

            <div style="display: flex; gap: 15px; margin-bottom: 15px; height: 350px;">
                <!-- Left Box: Documents -->
                <div style="flex: 1; border: 1px solid #000; padding: 15px; display: flex; flex-direction: column;">
                    <div style="margin-bottom: 10px; font-weight: normal; font-size: 14pt;">หลักฐานที่ใช้สมัคร</div>
                    <div style="line-height: 1.8; font-size: 12pt;">
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;">${student.doc_house_registration ? '✓' : ''}</span> สำเนาทะเบียนบ้าน 3 ฉบับ</div>
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;">${student.doc_id_card ? '✓' : ''}</span> สำเนาบัตรประจำตัวประชาชน 3 ฉบับ</div>
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;">${student.doc_name_change ? '✓' : ''}</span> สำเนาเปลี่ยนชื่อนาม-สกุล (ถ้ามี)</div>
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;">${student.doc_education ? '✓' : ''}</span> สำเนาวุฒิการศึกษา 3 ฉบับ</div>
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;">${student.doc_photo ? '✓' : ''}</span> รูปถ่ายขนาด 1 นิ้ว จำนวน 3 รูป</div>
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;"></span> สำเนาบัตรประชาชนผู้ปกครอง 3 ฉบับ</div>
                        <div style="display: flex; align-items: center;"><span style="display:inline-block; width:16px; height:16px; border:1px solid #000; margin-right:10px; display:flex; align-items:center; justify-content:center;"></span> สำเนาทะเบียนบ้านผู้ปกครอง 3 ฉบับ</div>
                    </div>
                </div>

                <!-- Right Box: Officer Signature -->
                <div style="flex: 1; border: 1px solid #000; padding: 15px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;">
                    <div style="width: 100%; text-align: left; padding-left: 20px; font-size: 12pt;">
                        ลงชื่อ ........................................................................
                    </div>
                    <div style="margin-bottom: 10px; font-size: 12pt;">
                        (........................................................................)
                    </div>
                    <div style="margin-bottom: 10px; font-size: 12pt;">
                        ผู้รับสมัครศึกษา
                    </div>
                    <div style="font-size: 12pt;">
                        วันที่.........เดือน........................พ.ศ. .........
                    </div>
                </div>
            </div>

            <!-- Bottom Box: Financial -->
            <div style="border: 1px solid #000; padding: 20px; height: 350px;">
                <div style="text-align: center; font-weight: bold; text-decoration: underline; margin-bottom: 40px; font-size: 14pt;">บันทึกส่วนการเงิน</div>
                
                <div style="display: flex; justify-content: space-between;">
                    <div style="width: 45%; padding-left: 20px;">
                        <div style="margin-bottom: 30px; display: flex; align-items: center;">
                            <span style="display:inline-block; width:24px; height:24px; border:1px solid #000; margin-right:15px; display:flex; align-items:center; justify-content:center;">${student.payment_method === 'full' ? '✓' : ''}</span> 
                            <span style="font-weight: bold; font-size: 14pt;">ชำระเงินสดจำนวนเต็ม</span>
                        </div>
                        <div style="display: flex; align-items: center;">
                            <span style="display:inline-block; width:24px; height:24px; border:1px solid #000; margin-right:15px; display:flex; align-items:center; justify-content:center;">${student.payment_method === 'installment' ? '✓' : ''}</span> 
                            <span style="font-weight: bold; font-size: 14pt;">ผ่อนชำระ</span>
                        </div>
                    </div>

                    <div style="width: 50%; text-align: right; line-height: 2.5; font-size: 12pt; padding-right: 20px;">
                        <div style="margin-bottom: 10px;">นักเรียนได้ชำระเงินได้บางส่วน</div>
                        <div style="margin-bottom: 20px;">เป็นจำนวนเงิน........................................บาท</div>
                        <div style="margin-top: 40px;">ลงชื่อ......................................................ผู้รับเงิน</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="page-break"></div>

        <div style="text-align: center; margin-bottom: 10px;">
          <img src="https://www.ecvc.ac.th/GRADE-ECVE/images/logo.png" alt="School Logo" style="height: 80px; width: auto;">
          <div style="font-size: 20px; font-weight: bold; margin-top: 15px;">ใบมอบตัว</div>
          <div style="font-size: 18px; font-weight: bold; margin-top: 5px;">วิทยาลัยอาชีวศึกษาเอกปัญญาหริภุญชัย อำเภอเมืองลำพูน จังหวัดลำพูน</div>
        </div>

        <div style="line-height: 2.2; font-size: 16px; width: 90%; margin: 0 auto;">
            <div style="text-align: right; margin-bottom: 20px; margin-top: 20px;">
                วันที่..........<span style="color:blue;">${new Date().getDate()}</span>..........เดือน................<span style="color:blue;">${new Date().toLocaleString('th-TH', { month: 'long' })}</span>................พ.ศ.......<span style="color:blue;">${new Date().getFullYear() + 543}</span>.......
            </div>

            <div style="text-indent: 40px; text-align: justify;">
                ข้าพเจ้า (ผู้ปกครอง) นาย/นางสาว/นาง <span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.guardian_name || "..........................................................................."}</span>
                ซึ่งเกี่ยวข้องเป็น <span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.guardian_relation || "................................................"}</span>
                อาชีพ <span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.guardian_occupation || "...................................."}</span> อยู่บ้านเลขที่ <span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.guardian_address || "........................................................................................................................................................................"}</span>
            </div>
            
            <div style="text-indent: 0px; text-align: justify;">
                ขอมอบตัว นาย/นาง/นางสาว...<span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.first_name} ${student.last_name}</span>...ให้เป็นนักเรียน/นักศึกษา ของวิทยาลัยอาชีวศึกษาเอกปัญญาหริภุญชัย
            </div>

            <div style="text-indent: 40px; text-align: justify; margin-top: 5px;">
                โดยยอมรับเป็นผู้ปกครองของนาย/นางสาว <span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.first_name} ${student.last_name}</span> ข้าพเจ้าขอรับผิดชอบในเรื่องราวต่างๆ ของนักเรียน/นักศึกษา ทั้งในด้านความประพฤติ การศึกษาเล่าเรียน และช่วยตักเตือน ดูแลให้ประพฤติ ปฏิบัติตามคำสอน ข้อบังคับ และระเบียบวินัย ของสถานศึกษาด้วยดีทุกประการ และหากนักเรียน/นักศึกษา ทำความเสียหายใดๆ เกี่ยวกับทรัพย์สินของบุคคลใดหรือของสถานศึกษา ข้าพเจ้ายินดีชดใช้ค่าเสียหายที่เกิดขึ้นนั้นทุกกรณี
            </div>

            <div style="text-indent: 40px; text-align: justify; margin-top: 5px;">
                อนึ่ง ข้าพเจ้าได้อ่านและเข้าใจ ระเบียบ ข้อบังคับต่างๆ ของสถานศึกษาแห่งนี้เป็นอย่างดีแล้ว และเห็นชอบทุกประการ จึงได้มอบตัว นาย/นางสาว <span style="border-bottom: 1px dotted #999; padding: 0 10px; color: blue;">${student.first_name} ${student.last_name}</span> พร้อมเอกสารหลักฐานสำคัญต่างๆ ตามที่วิทยาลัยฯเรียกขอ เพื่อให้เข้า เป็นนักเรียน/นักศึกษา ของทางวิทยาลัยอาชีวศึกษาเอกปัญญาหริภุญชัยแห่งนี้ ตั้งแต่วันนี้เป็นต้นไป
            </div>

            <div style="margin-top: 60px; display: flex; flex-direction: column; align-items: flex-end;">
                 <div style="width: 350px; text-align: center; margin-bottom: 30px;">
                    <div>ลงชื่อ............................................................ผู้ปกครอง</div>
                    <div style="margin-top: 5px;">( <span style="color: blue;">${student.guardian_name || "..........................................................."}</span> )</div>
                </div>
                
                <div style="width: 350px; text-align: center; margin-bottom: 30px;">
                    <div>ลงชื่อ............................................................ผู้รับสมัคร</div>
                    <div style="margin-top: 5px;">(............................................................)</div>
                </div>
                
                <div style="width: 350px; text-align: center;">
                    <div>ลงชื่อ............................................................พยาน</div>
                    <div style="margin-top: 5px;">(............................................................)</div>
                </div>
            </div>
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

  const renderPaymentStatus = (status: string, amount?: number, remaining?: number) => {
    if (status === "paid") {
      return (
        <Badge className="bg-success text-success-foreground hover:bg-success/80">
          ครบแล้ว
        </Badge>
      );
    }

    if (amount || remaining) {
      return (
        <div className="flex flex-col items-center gap-1 text-xs">
          {amount ? (
            <span className="text-emerald-600 font-medium whitespace-nowrap">
              ชำระ: {amount.toLocaleString()}
            </span>
          ) : null}
          {remaining ? (
            <span className="text-red-500 font-medium whitespace-nowrap">
              ค้าง: {remaining.toLocaleString()}
            </span>
          ) : null}
        </div>
      );
    }

    return (
      <Badge variant="secondary" className="bg-warning text-warning-foreground hover:bg-warning/80">
        รอชำระ
      </Badge>
    );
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
                    <TableHead>ผู้รับสมัคร</TableHead>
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
                      <TableCell className="text-muted-foreground text-sm">
                        {student.recruiter_name || "-"}
                      </TableCell>
                      <TableCell>{student.phone || "-"}</TableCell>
                      <TableCell className="text-center">
                        {renderPaymentStatus(
                          student.deposit_status,
                          student.deposit_amount,
                          student.deposit_remaining
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {renderPaymentStatus(
                          student.tuition_status,
                          student.tuition_amount,
                          student.tuition_remaining
                        )}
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
