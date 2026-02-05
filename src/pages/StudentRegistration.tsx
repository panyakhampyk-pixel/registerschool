
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { User, Home, Users, GraduationCap, FileText, Banknote, UserCheck, Loader2, CheckCircle, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { db } from "@/integrations/firebase/client";
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, where } from "firebase/firestore";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const studentSchema = z.object({
    prefix: z.string().optional(),
    first_name: z.string().min(1, "กรุณากรอกชื่อ"),
    last_name: z.string().min(1, "กรุณากรอกนามสกุล"),
    id_card: z.string().optional(),
    birth_date: z.string().optional(),
    ethnicity: z.string().optional(),
    nationality: z.string().optional(),
    religion: z.string().optional(),
    birthplace: z.string().optional(),
    weight: z.string().optional(),
    height: z.string().optional(),
    disease: z.string().optional(),

    registered_address: z.string().optional(),
    current_address: z.string().optional(),
    phone: z.string().optional(),

    father_name: z.string().optional(),
    father_id_card: z.string().optional(),
    father_age: z.string().optional(),
    father_occupation: z.string().optional(),
    father_phone: z.string().optional(),

    mother_name: z.string().optional(),
    mother_id_card: z.string().optional(),
    mother_age: z.string().optional(),
    mother_occupation: z.string().optional(),
    mother_phone: z.string().optional(),

    parents_status: z.string().optional(),

    guardian_name: z.string().optional(),
    guardian_id_card: z.string().optional(),
    guardian_age: z.string().optional(),
    guardian_occupation: z.string().optional(),
    guardian_relation: z.string().optional(),
    guardian_phone: z.string().optional(),
    guardian_address: z.string().optional(),

    siblings_count: z.string().optional(),
    siblings_male: z.string().optional(),
    siblings_female: z.string().optional(),

    old_school: z.string().optional(),
    old_school_location: z.string().optional(),
    gpa: z.string().optional(),
    graduated_year: z.string().optional(),
    education_level: z.string().optional(),
    apply_level: z.string().optional(),

    payment_method: z.string().optional(),
    payment_amount: z.string().optional(),

    // Recruiter Selection
    recruiter_name: z.string().optional(),

    receiver_name: z.string().optional(),

    parent_signature_name: z.string().optional(),
    parent_signature_address: z.string().optional(),

    // Documents
    doc_house_registration: z.boolean().default(false),
    doc_id_card: z.boolean().default(false),
    doc_education: z.boolean().default(false),
    doc_photo: z.boolean().default(false),
    doc_name_change: z.boolean().default(false),
});

type StudentFormData = z.infer<typeof studentSchema>;

const StudentRegistration = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [teachers, setTeachers] = useState<{ id: string, name: string, email: string }[]>([]);

    useEffect(() => {
        const fetchTeachers = async () => {
            try {
                // Fetch users who are teachers
                const usersRef = collection(db, "users");
                // Note: If you have index issues, just fetch all and filter
                const q = query(usersRef, orderBy("created_at", "desc"));
                const snapshot = await getDocs(q);

                const loadedTeachers = snapshot.docs
                    .map(doc => ({ id: doc.id, ...doc.data() } as any))
                    .filter(u => u.role === "teacher" || u.role === "admin" || u.role === "super_admin") // Allow admins too? User said "Teacher". Let's include admins just in case.
                    .map(u => ({
                        id: u.id,
                        name: u.name || u.email,
                        email: u.email
                    }));

                setTeachers(loadedTeachers);
            } catch (error) {
                console.error("Error fetching teachers", error);
            }
        };
        fetchTeachers();
    }, []);

    const form = useForm<StudentFormData>({
        resolver: zodResolver(studentSchema),
        defaultValues: {
            prefix: "",
            first_name: "",
            last_name: "",
            id_card: "",
            birth_date: "",
            ethnicity: "",
            nationality: "",
            religion: "",
            birthplace: "",
            weight: "",
            height: "",
            disease: "",

            registered_address: "",
            current_address: "",
            phone: "",

            father_name: "",
            father_id_card: "",
            father_age: "",
            father_occupation: "",
            father_phone: "",

            mother_name: "",
            mother_id_card: "",
            mother_age: "",
            mother_occupation: "",
            mother_phone: "",

            parents_status: "",

            guardian_name: "",
            guardian_id_card: "",
            guardian_age: "",
            guardian_occupation: "",
            guardian_relation: "",
            guardian_phone: "",
            guardian_address: "",

            siblings_count: "",
            siblings_male: "",
            siblings_female: "",

            old_school: "",
            old_school_location: "",
            gpa: "",
            graduated_year: "",
            education_level: "",
            apply_level: "",

            payment_method: "full",
            payment_amount: "",
            recruiter_name: "", // Form field
            receiver_name: "",

            parent_signature_name: "",
            parent_signature_address: "",

            doc_house_registration: false,
            doc_id_card: false,
            doc_education: false,
            doc_photo: false,
            doc_name_change: false,
        },
    });

    const onSubmit = async (data: StudentFormData) => {
        setIsSubmitting(true);
        try {
            // Helper to clean data: remove undefined, replace with null or empty string
            const cleanData = Object.entries(data).reduce((acc, [key, value]) => {
                acc[key] = value === undefined ? "" : value;
                return acc;
            }, {} as any);

            const studentData = {
                ...cleanData,
                created_at: serverTimestamp(),
                // Map fields to match what StudentTable might expect or generic fields
                deposit_status: "pending",
                tuition_status: "pending",
                grade_level: data.apply_level || "ไม่ระบุ", // Use apply_level as grade_level for now
                address: data.current_address || data.registered_address || "",
                parent_name: data.guardian_name || data.father_name || data.mother_name || "",
                parent_phone: data.guardian_phone || data.father_phone || data.mother_phone || "",
                email: "", // Field exists in table but not in form form explicitly
                nickname: "", // Field exists in table
                recruiter_name: data.recruiter_name || localStorage.getItem("userName") || null, // Use form selection first
            };

            await addDoc(collection(db, "students"), studentData);

            setIsSuccess(true);
            toast.success("บันทึกข้อมูลสำเร็จ");
            form.reset();
            window.scrollTo(0, 0);
        } catch (error: any) {
            console.error("Error adding document: ", error);
            if (error.code === 'permission-denied') {
                toast.error("ไม่สามารถบันทึกข้อมูลได้: สิทธิ์ไม่เพียงพอ (กรุณาตรวจสอบ Firestore Security Rules)");
            } else {
                toast.error("เกิดข้อผิดพลาดในการบันทึกข้อมูล: " + error.message);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <Card className="max-w-md w-full text-center py-12">
                    <CardContent className="space-y-4">
                        <div className="mx-auto h-20 w-20 bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle className="h-10 w-10 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">บันทึกข้อมูลสำเร็จ</h2>
                        <p className="text-gray-500">ข้อมูลการสมัครเรียนถูกบันทึกเรียบร้อยแล้ว</p>
                        <Button onClick={() => setIsSuccess(false)} className="mt-4">
                            กลับไปหน้าแบบฟอร์ม
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 relative">
            {/* Login Button (Top Right) */}
            <div className="absolute right-4 top-4 z-10">
                <Link to="/login">
                    <Button variant="outline" size="sm" className="gap-2 bg-white/80 hover:bg-white">
                        <LogIn className="h-4 w-4" />
                        <span className="hidden sm:inline">เจ้าหน้าที่เข้าสู่ระบบ</span>
                    </Button>
                </Link>
            </div>

            <div className="max-w-4xl mx-auto space-y-8">
                <div className="text-center pt-8">
                    <img
                        src="https://www.ecvc.ac.th/GRADE-ECVE/images/logo.png"
                        alt="School Logo"
                        className="h-24 w-auto mx-auto mb-6 hover:scale-105 transition-transform duration-300"
                    />
                    <h1 className="text-3xl font-bold text-gray-900">แบบฟอร์มรับสมัครนักเรียน</h1>
                    <p className="mt-2 text-gray-600">วิทยาลัยอาชีวศึกษาเอกปัญญาหริภุญชัย</p>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        {/* 0. เลือกอาจารย์ผู้รับสมัคร */}
                        <Card className="border-primary/20 bg-primary/5">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <UserCheck className="h-5 w-5" />
                                    อาจารย์ผู้รับสมัคร (Recruiter)
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="recruiter_name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>เลือกอาจารย์ที่แนะนำ/รับสมัคร</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="bg-white">
                                                        <SelectValue placeholder="เลือกอาจารย์..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {teachers.map((t) => (
                                                        <SelectItem key={t.id} value={t.name}>
                                                            {t.name} ({t.email})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* 1. ข้อมูลผู้สมัคร */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <User className="h-5 w-5" />
                                    ข้อมูลผู้สมัคร/นักเรียน
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Row 1: คำนำหน้า, ชื่อ, นามสกุล */}
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                    <div className="md:col-span-2">
                                        <FormField
                                            control={form.control}
                                            name="prefix"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>คำนำหน้าชื่อ</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="เลือก" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="child_boy">ด.ช.</SelectItem>
                                                            <SelectItem value="child_girl">ด.ญ.</SelectItem>
                                                            <SelectItem value="mr">นาย</SelectItem>
                                                            <SelectItem value="ms">นางสาว</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-5">
                                        <FormField
                                            control={form.control}
                                            name="first_name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>ชื่อจริง</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="ชื่อจริง" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-5">
                                        <FormField
                                            control={form.control}
                                            name="last_name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>นามสกุล</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="นามสกุล" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>

                                {/* Row 2: เลขบัตร, วันเกิด, สถานที่เกิด */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="id_card"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>เลขประจำตัวประชาชน</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="x-xxxx-xxxxx-xx-x" maxLength={13} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="birth_date"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>วันเดือนปีเกิด</FormLabel>
                                                <FormControl>
                                                    <Input type="date" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="birthplace"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>สถานที่เกิด</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="จังหวัด..." {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Row 3: เชื้อชาติ, สัญชาติ, ศาสนา, น้ำหนัก, ส่วนสูง */}
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="ethnicity"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>เชื้อชาติ</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="ไทย" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="nationality"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>สัญชาติ</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="ไทย" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="religion"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>ศาสนา</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="พุทธ" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="weight"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>น้ำหนัก (กก.)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="height"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>ส่วนสูง (ซม.)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Row 4: โรคประจำตัว */}
                                <FormField
                                    control={form.control}
                                    name="disease"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>โรคประจำตัว (ถ้ามี)</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="ระบุโรคประจำตัว หรือ พิมพ์ 'ไม่มี'" className="resize-none" rows={2} {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* 2. ที่อยู่และการติดต่อ */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <Home className="h-5 w-5" />
                                    ที่อยู่และการติดต่อ
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <FormField
                                    control={form.control}
                                    name="registered_address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>ที่อยู่ตามทะเบียนบ้าน</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="บ้านเลขที่ หมู่ หมู่บ้าน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex items-center space-x-2">
                                    <Checkbox id="sameAddress" onCheckedChange={(checked) => {
                                        if (checked) {
                                            form.setValue("current_address", form.getValues("registered_address"));
                                        }
                                    }} />
                                    <Label htmlFor="sameAddress">ที่อยู่ปัจจุบันเหมือนกับที่อยู่ตามทะเบียนบ้าน</Label>
                                </div>

                                <FormField
                                    control={form.control}
                                    name="current_address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>ที่อยู่ปัจจุบัน</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="ระบุที่อยู่ปัจจุบัน..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>เบอร์โทรศัพท์มือถือ</FormLabel>
                                            <FormControl>
                                                <Input placeholder="0xx-xxx-xxxx" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* 3. ข้อมูลบิดา-มารดา */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <Users className="h-5 w-5" />
                                    ข้อมูลบิดา–มารดา
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                {/* Father */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-lg text-primary/80 border-l-4 border-primary pl-2">ข้อมูลบิดา</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                        <div className="md:col-span-12">
                                            <FormField
                                                control={form.control}
                                                name="father_name"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>ชื่อ–สกุลบิดา</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-5">
                                            <FormField
                                                control={form.control}
                                                name="father_id_card"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>เลขประจำตัวประชาชน</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <FormField
                                                control={form.control}
                                                name="father_age"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>อายุ (ปี)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-5">
                                            <FormField
                                                control={form.control}
                                                name="father_phone"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>เบอร์โทรศัพท์</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-12">
                                            <FormField
                                                control={form.control}
                                                name="father_occupation"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>อาชีพ</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                {/* Mother */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-lg text-primary/80 border-l-4 border-primary pl-2">ข้อมูลมารดา</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                        <div className="md:col-span-12">
                                            <FormField
                                                control={form.control}
                                                name="mother_name"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>ชื่อ–สกุลมารดา</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-5">
                                            <FormField
                                                control={form.control}
                                                name="mother_id_card"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>เลขประจำตัวประชาชน</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <FormField
                                                control={form.control}
                                                name="mother_age"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>อายุ (ปี)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-5">
                                            <FormField
                                                control={form.control}
                                                name="mother_phone"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>เบอร์โทรศัพท์</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="md:col-span-12">
                                            <FormField
                                                control={form.control}
                                                name="mother_occupation"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>อาชีพ</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <FormField
                                    control={form.control}
                                    name="parents_status"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>สถานภาพบิดา–มารดา</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="เลือกสถานภาพ" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="together">อยู่ด้วยกัน</SelectItem>
                                                    <SelectItem value="separated">แยกกันอยู่</SelectItem>
                                                    <SelectItem value="divorced">หย่าร้าง</SelectItem>
                                                    <SelectItem value="father_deceased">บิดาถึงแก่กรรม</SelectItem>
                                                    <SelectItem value="mother_deceased">มารดาถึงแก่กรรม</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* 4. ข้อมูลผู้ปกครอง */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <UserCheck className="h-5 w-5" />
                                    ข้อมูลผู้ปกครอง
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                    <div className="md:col-span-12">
                                        <FormField
                                            control={form.control}
                                            name="guardian_name"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>ชื่อ–สกุล</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-5">
                                        <FormField
                                            control={form.control}
                                            name="guardian_id_card"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>เลขประจำตัวประชาชน</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <FormField
                                            control={form.control}
                                            name="guardian_age"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>อายุ (ปี)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-5">
                                        <FormField
                                            control={form.control}
                                            name="guardian_phone"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>เบอร์โทรศัพท์</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-6">
                                        <FormField
                                            control={form.control}
                                            name="guardian_occupation"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>อาชีพ</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-6">
                                        <FormField
                                            control={form.control}
                                            name="guardian_relation"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>ความสัมพันธ์กับนักเรียน</FormLabel><FormControl><Input placeholder="เช่น ลุง, ป้า, พี่..." {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-12">
                                        <FormField
                                            control={form.control}
                                            name="guardian_address"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>ที่อยู่ผู้ปกครอง</FormLabel><FormControl><Textarea className="resize-none" rows={3} {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* 5. ข้อมูลครอบครัว */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <Users className="h-5 w-5" />
                                    ข้อมูลครอบครัว
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="siblings_count"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>จำนวนพี่น้องรวมตัวเอง (คน)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="siblings_male"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>ชาย (คน)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="siblings_female"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>หญิง (คน)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* 6. ข้อมูลการศึกษาเดิม */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <GraduationCap className="h-5 w-5" />
                                    ข้อมูลการศึกษาเดิม
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <FormField
                                            control={form.control}
                                            name="old_school"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>โรงเรียนเดิม</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <FormField
                                            control={form.control}
                                            name="old_school_location"
                                            render={({ field }) => (
                                                <FormItem><FormLabel>ที่ตั้งโรงเรียน</FormLabel><FormControl><Input placeholder="อำเภอ/จังหวัด" {...field} /></FormControl></FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={form.control}
                                        name="gpa"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>ผลการเรียนเฉลี่ย (GPA)</FormLabel><FormControl><Input placeholder="0.00" {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="graduated_year"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>ปีที่จบการศึกษา</FormLabel><FormControl><Input placeholder="พ.ศ." {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="education_level"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>วุฒิการศึกษา</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="apply_level"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>ระดับ/สาขาที่สมัคร</FormLabel><FormControl><Input placeholder="เช่น ปวช. คอมพิวเตอร์ธุรกิจ" {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* 7. หลักฐานที่ใช้สมัคร */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <FileText className="h-5 w-5" />
                                    หลักฐานที่ใช้สมัคร
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                <FormField
                                    control={form.control}
                                    name="doc_house_registration"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                    สำเนาทะเบียนบ้าน
                                                </FormLabel>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="doc_id_card"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                    สำเนาบัตรประชาชน (ผู้สมัคร/ผู้ปกครอง)
                                                </FormLabel>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="doc_education"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                    สำเนาวุฒิการศึกษา
                                                </FormLabel>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="doc_photo"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                    รูปถ่าย
                                                </FormLabel>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="doc_name_change"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                    เอกสารเปลี่ยนชื่อ–สกุล (ถ้ามี)
                                                </FormLabel>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* 8. ส่วนของเจ้าหน้าที่ */}
                        <Card className="bg-slate-50 border-dashed border-2">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-slate-700">
                                    <Banknote className="h-5 w-5" />
                                    ส่วนของเจ้าหน้าที่
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <FormField
                                    control={form.control}
                                    name="payment_method"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>บันทึกการชำระเงิน</FormLabel>
                                            <FormControl>
                                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4 mt-2">
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem value="full" id="pay_full" />
                                                        <Label htmlFor="pay_full">ชำระเต็ม</Label>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem value="partial" id="pay_partial" />
                                                        <Label htmlFor="pay_partial">ผ่อนชำระ</Label>
                                                    </div>
                                                </RadioGroup>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="payment_amount"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>จำนวนเงิน (บาท)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="receiver_name"
                                        render={({ field }) => (
                                            <FormItem><FormLabel>ลงชื่อผู้รับเงิน</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* 9. ใบมอบตัว */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl text-primary">
                                    <UserCheck className="h-5 w-5" />
                                    ใบมอบตัว
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <FormField
                                    control={form.control}
                                    name="parent_signature_name"
                                    render={({ field }) => (
                                        <FormItem><FormLabel>ชื่อผู้ปกครองผู้มอบตัว</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="parent_signature_address"
                                    render={({ field }) => (
                                        <FormItem><FormLabel>ที่อยู่และอาชีพผู้ปกครอง</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                                    )}
                                />

                                <div className="space-y-2">
                                    <Label>คำรับรองความรับผิดชอบ</Label>
                                    <div className="text-sm text-gray-500 border p-4 rounded-md">
                                        ข้าพเจ้าขอรับรองว่าจะให้ความร่วมมือกับทางโรงเรียนในการดูแลความประพฤติของนักเรียน...
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                                    <div className="text-center space-y-4">
                                        <div className="border-b border-black h-8 mt-4"></div>
                                        <Label>ลงชื่อผู้ปกครอง</Label>
                                    </div>
                                    <div className="text-center space-y-4">
                                        <div className="border-b border-black h-8 mt-4"></div>
                                        <Label>ลงชื่อผู้รับสมัคร</Label>
                                    </div>
                                    <div className="text-center space-y-4">
                                        <div className="border-b border-black h-8 mt-4"></div>
                                        <Label>ลงชื่อพยาน</Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex justify-end gap-4">
                            <Button variant="outline" type="button">ยกเลิก</Button>
                            <Button type="submit" size="lg" disabled={isSubmitting}>
                                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> กำลังบันทึก</> : "บันทึกข้อมูล"}
                            </Button>
                        </div>

                    </form>
                </Form>
            </div>
        </div>
    );
};

export default StudentRegistration;
