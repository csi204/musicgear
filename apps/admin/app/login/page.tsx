"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
const WEB_PORTAL_URL =
  process.env.NEXT_PUBLIC_WEB_URL ||
  (IS_DEMO
    ? "https://musicgear-demo-web.cafe-translate.workers.dev"
    : "https://musicgear-web.thunderwolf2209.workers.dev");
const STAFF_PORTAL_URL =
  process.env.NEXT_PUBLIC_STAFF_URL ||
  (IS_DEMO
    ? "https://musicgear-demo-staff.cafe-translate.workers.dev"
    : "https://musicgear-staff.thunderwolf2209.workers.dev");

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const loginWithCredentials = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setLoading(true);
    
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือคุณไม่มีสิทธิ์เข้าถึง");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWithCredentials(email, password);
  };

  const handleFastDemoAdmin = async () => {
    setEmail("admin@musicgear.com");
    setPassword("password123");
    await loginWithCredentials("admin@musicgear.com", "password123");
  };

  return (
    <div className="flex items-center justify-center min-h-svh p-6 bg-background">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">
            MusicGear
            {IS_DEMO && (
              <span className="ml-2 inline-block align-middle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                DEMO
              </span>
            )}
          </h1>
          <h2 className="text-2xl font-bold">Admin Portal</h2>
          <p className="text-sm text-muted-foreground">
            {IS_DEMO ? "โหมดเดโม — ฐานข้อมูลแยกสำหรับทดลองใช้งาน" : "เข้าสู่ระบบเพื่อจัดการระบบ"}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input 
              type="email" 
              placeholder="อีเมล" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="space-y-2">
            <Input 
              type="password" 
              placeholder="รหัสผ่าน" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          
          {error && <p className="text-sm text-red-500">{error}</p>}
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </Button>
        </form>

        {IS_DEMO && (
          <div className="pt-4 border-t space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-center">
              Fast Login (Demo)
            </p>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={loading}
              onClick={handleFastDemoAdmin}
            >
              เข้าสู่ระบบด่วน — Admin (Demo)
            </Button>
          </div>
        )}

        <div className="pt-4 border-t space-y-2">
          <p className="text-xs text-muted-foreground text-center">สลับไปหน้าเข้าสู่ระบบบทบาทอื่น</p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`${WEB_PORTAL_URL}/login`}
              className="text-center text-xs font-medium py-2 px-3 rounded-md border hover:bg-accent transition-colors"
            >
              Customer Store ↗
            </a>
            <a
              href={`${STAFF_PORTAL_URL}/login`}
              className="text-center text-xs font-medium py-2 px-3 rounded-md border hover:bg-accent transition-colors"
            >
              Staff Portal ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
