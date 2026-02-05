
import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { db } from "@/integrations/firebase/client";
import { collection, getDocs, addDoc, query, orderBy, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { Loader2, Trash2, UserPlus, Shield, User, GraduationCap } from "lucide-react";

interface UserData {
    id: string;
    email: string;
    name: string;
    role: "super_admin" | "admin" | "teacher";
    created_at: any;
}

export function UserManagement() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        name: "",
        role: "teacher",
        password: "" // In a real app, handle this securely via Auth SDK
    });

    const fetchUsers = async () => {
        try {
            const q = query(collection(db, "users"), orderBy("created_at", "desc"));
            const querySnapshot = await getDocs(q);
            const fetchedUsers: UserData[] = [];
            querySnapshot.forEach((doc) => {
                fetchedUsers.push({ id: doc.id, ...doc.data() } as UserData);
            });
            setUsers(fetchedUsers);
        } catch (error) {
            console.error("Error fetching users:", error);
            toast.error("ไม่สามารถดึงข้อมูลผู้ใช้งานได้");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // 1. Create User in Firestore (Directory)
            // Note: In a real Supabase/Firebase Auth system, you would create the Auth User here.
            // For this demo, we are just managing the local DB record.
            await addDoc(collection(db, "users"), {
                email: formData.email,
                name: formData.name,
                role: formData.role,
                password: formData.password, // Dev Mode: Saving password for login simulation
                created_at: serverTimestamp(),
            });

            toast.success("สร้างบัญชีผู้ใช้สำเร็จ");
            setIsOpen(false);
            setFormData({ email: "", name: "", role: "teacher", password: "" });
            fetchUsers();
        } catch (error: any) {
            toast.error("เกิดข้อผิดพลาด: " + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteUser = async (id: string, email: string) => {
        if (!confirm(`คุณต้องการลบผู้ใช้ ${email} ใช่หรือไม่?`)) return;
        try {
            await deleteDoc(doc(db, "users", id));
            toast.success("ลบผู้ใช้สำเร็จ");
            fetchUsers();
        } catch (error: any) {
            toast.error("ลบไม่สำเร็จ: " + error.message);
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case "super_admin":
                return <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-semibold flex items-center w-fit gap-1"><Shield className="w-3 h-3" /> Super Admin</span>;
            case "admin":
                return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold flex items-center w-fit gap-1"><User className="w-3 h-3" /> Admin</span>;
            case "teacher":
                return <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold flex items-center w-fit gap-1"><GraduationCap className="w-3 h-3" /> Teacher</span>;
            default:
                return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-semibold">{role}</span>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">จัดการผู้ใช้งาน</h2>
                    <p className="text-muted-foreground">รายชื่อผู้ดูแลระบบและอาจารย์</p>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <UserPlus className="mr-2 h-4 w-4" /> เพิ่มผู้ใช้งาน (Admin/Teacher)
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>เพิ่มบัญชีผู้ใช้ใหม่</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div className="space-y-2">
                                <Label>ชื่อ-นามสกุล</Label>
                                <Input
                                    required
                                    placeholder="สมชาย ใจดี"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>อีเมล</Label>
                                <Input
                                    required
                                    type="email"
                                    placeholder="teacher@school.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>รหัสผ่าน (สำหรับการเข้าสู่ระบบ)</Label>
                                <Input
                                    required
                                    type="password"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>ตำแหน่ง</Label>
                                <Select
                                    value={formData.role}
                                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="teacher">ครู/อาจารย์ (Teacher)</SelectItem>
                                        <SelectItem value="admin">แอดมิน (Admin)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "บันทึกข้อมูล"}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ชื่อ-นามสกุล</TableHead>
                            <TableHead>อีเมล</TableHead>
                            <TableHead>ตำแหน่ง</TableHead>
                            <TableHead className="text-right">จัดการ</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                    ไม่พบข้อมูลผู้ใช้งาน
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                                    <TableCell className="text-right">
                                        {user.role !== "super_admin" && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => handleDeleteUser(user.id, user.email)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
