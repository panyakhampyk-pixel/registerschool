import { Navbar } from "@/components/Navbar";
import { StudentForm } from "@/components/StudentForm";
import { GraduationCap, BookOpen, Users } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 to-background py-16">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center justify-center rounded-full bg-primary/10 px-4 py-2">
              <GraduationCap className="mr-2 h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">เปิดรับสมัครนักเรียนใหม่</span>
            </div>
            <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              ระบบรับสมัครนักเรียน
            </h1>
            <p className="mb-8 text-lg text-muted-foreground">
              กรอกข้อมูลเพื่อสมัครเรียน เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันการสมัคร
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/register" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 rounded-md px-8">
                สมัครเรียนทันที
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute -left-32 -top-32 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
      </section>

      {/* Features */}
      <section className="border-b border-border/40 py-12">
        <div className="container">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="flex items-start gap-4 animate-slide-in">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">หลักสูตรมาตรฐาน</h3>
                <p className="text-sm text-muted-foreground">
                  หลักสูตรการศึกษาที่ได้มาตรฐานกระทรวงศึกษาธิการ
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 animate-slide-in" style={{ animationDelay: "0.1s" }}>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">ครูผู้เชี่ยวชาญ</h3>
                <p className="text-sm text-muted-foreground">
                  ทีมครูที่มีประสบการณ์และความเชี่ยวชาญในการสอน
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 animate-slide-in" style={{ animationDelay: "0.2s" }}>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">สิ่งแวดล้อมดี</h3>
                <p className="text-sm text-muted-foreground">
                  บรรยากาศการเรียนรู้ที่เอื้อต่อการพัฒนาเด็ก
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="py-12">
        <div className="container">
          <div className="mx-auto max-w-2xl">
            <StudentForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© 2024 ระบบรับสมัครนักเรียน. สงวนลิขสิทธิ์.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
