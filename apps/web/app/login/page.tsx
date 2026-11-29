"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Eye, EyeOff } from "lucide-react";
import { storeSession } from "../../lib/auth";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
const STAFF_PORTAL_URL =
  process.env.NEXT_PUBLIC_STAFF_URL ||
  (IS_DEMO
    ? "https://musicgear-demo-staff.cafe-translate.workers.dev"
    : "https://musicgear-staff.thunderwolf2209.workers.dev");
const ADMIN_PORTAL_URL =
  process.env.NEXT_PUBLIC_ADMIN_URL ||
  (IS_DEMO
    ? "https://musicgear-demo-admin.cafe-translate.workers.dev"
    : "https://musicgear-admin.thunderwolf2209.workers.dev");

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get("callbackUrl") || "/";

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
        setError(data.error || "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      } else {
        const data = await res.json();
        if (data.token) {
          storeSession({ access_token: data.token });
        }
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
    } finally {
      setLoading(false);
    }
  };

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWithCredentials(email, password);
  };

  const handleFastDemoCustomer = async () => {
    setEmail("customer@musicgear.com");
    setPassword("password123");
    await loginWithCredentials("customer@musicgear.com", "password123");
  };

  const handleGoogleLogin = () => {
    const kindeIssuer = process.env.NEXT_PUBLIC_KINDE_ISSUER_URL || "https://musicgear.kinde.com";
    const clientId = process.env.NEXT_PUBLIC_KINDE_CLIENT_ID || "ed22eb113b904bec84191ea3486b9722";
    const redirectUri = `${window.location.origin}/auth/callback`;
    const connectionId = "conn_019ee5d95bfd2150cca15e493509718b";
    const authUrl = `${kindeIssuer}/oauth2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid+profile+email&connection_id=${connectionId}&prompt=login`;
    window.location.href = authUrl;
  };

  return (
    <div className="flex items-center justify-center min-h-svh p-6 bg-background">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">
            เข้าสู่ระบบ
            {IS_DEMO && (
              <span className="ml-2 inline-block align-middle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                DEMO
              </span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground">
            {IS_DEMO
              ? "โหมดเดโม — ฐานข้อมูลแยกสำหรับทดลองใช้งานทุกบทบาท"
              : "เพื่อประสบการณ์การช้อปปิ้งที่ดีที่สุด"}
          </p>
        </div>
        
        <form onSubmit={handleCredentialsLogin} className="space-y-4">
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
            <div className="relative">
              <Input 
                type={showPassword ? "text" : "password"}
                placeholder="รหัสผ่าน" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          
          {error && <p className="text-sm text-red-500">{error}</p>}
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบด้วยอีเมล"}
          </Button>
          <div className="flex justify-center">
            <a href="/forgot-password" className="text-xs text-muted-foreground hover:text-primary underline">ลืมรหัสผ่าน?</a>
          </div>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              หรือ
            </span>
          </div>
        </div>

        <Button variant="outline" type="button" className="w-full relative flex items-center justify-center gap-2" onClick={handleGoogleLogin}>
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            <path d="M1 1h22v22H1z" fill="none"/>
          </svg>
          เข้าสู่ระบบด้วย Google
        </Button>
        
        <p className="text-center text-sm text-muted-foreground">
          ยังไม่มีบัญชีใช่ไหม? <a href="/register" className="underline hover:text-primary">สมัครสมาชิก</a>
        </p>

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
              onClick={handleFastDemoCustomer}
            >
              เข้าสู่ระบบด่วน — Customer (Demo)
            </Button>
          </div>
        )}

        <div className="pt-4 border-t space-y-2">
          <p className="text-xs text-muted-foreground text-center">สลับไปหน้าเข้าสู่ระบบบทบาทอื่น</p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`${STAFF_PORTAL_URL}/login`}
              className="text-center text-xs font-medium py-2 px-3 rounded-md border hover:bg-accent transition-colors"
            >
              Staff Portal ↗
            </a>
            <a
              href={`${ADMIN_PORTAL_URL}/login`}
              className="text-center text-xs font-medium py-2 px-3 rounded-md border hover:bg-accent transition-colors"
            >
              Admin Portal ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
