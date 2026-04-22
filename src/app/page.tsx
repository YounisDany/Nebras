"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Upload,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  GraduationCap,
  Send,
  Camera,
  Loader2,
  LogIn,
  LogOut,
  Lock,
  User,
  RotateCcw,
  Eye,
  X,
  Sparkles,
  FileCheck,
  BarChart3,
  ArrowLeftRight,
} from "lucide-react";
import { toast } from "sonner";

/* ===================== TYPES ===================== */
interface CheckoutRequest {
  id: string;
  studentName: string;
  parentImage: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

interface AdminInfo {
  id: string;
  username: string;
}

/* ===================== HELPERS ===================== */
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
    pending: {
      label: "قيد الانتظار",
      icon: <Clock className="h-3.5 w-3.5" />,
      cls: "bg-amber-50 text-amber-700 border-amber-200/80 shadow-amber-100/50",
    },
    approved: {
      label: "مقبول",
      icon: <CheckCircle className="h-3.5 w-3.5" />,
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-emerald-100/50",
    },
    rejected: {
      label: "مرفوض",
      icon: <XCircle className="h-3.5 w-3.5" />,
      cls: "bg-rose-50 text-rose-700 border-rose-200/80 shadow-rose-100/50",
    },
  };

  const { label, icon, cls } = config[status] || config.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${cls}`}>
      {icon}
      {label}
    </span>
  );
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(dateStr));
}

/* ===================== CAMERA CAPTURE ===================== */
function CameraCapture({ onCapture, onClose }: { onCapture: (file: File, preview: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");

  const startCamera = async (facing: "environment" | "user") => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
      }
    } catch {
      setError("تعذر الوصول إلى الكاميرا. تأكدي من منح الإذن.");
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          setIsStreaming(true);
        }
      } catch {
        if (!cancelled) setError("تعذر الوصول إلى الكاميرا. تأكدي من منح الإذن.");
      }
    };
    init();
    return () => { cancelled = true; stopCamera(); };
  }, [stopCamera]);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `camera_${Date.now()}.jpg`, { type: "image/jpeg" });
      setCapturedFile(file);
      setCapturedPreview(URL.createObjectURL(blob));
      stopCamera();
    }, "image/jpeg", 0.92);
  };

  const handleRetake = () => {
    if (capturedPreview) URL.revokeObjectURL(capturedPreview);
    setCapturedFile(null);
    setCapturedPreview(null);
    const f = cameraFacing === "environment" ? "user" : "environment";
    setCameraFacing(f);
    startCamera(f);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-slate-900 via-slate-800 to-black flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 z-10">
        <button onClick={onClose} className="flex items-center gap-1.5 text-white/80 hover:text-white transition-colors">
          <X className="h-5 w-5" />
          <span className="text-sm font-medium">إغلاق</span>
        </button>
        <h3 className="text-white font-bold text-lg">التقاط صورة الهوية</h3>
        <div className="w-16" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-5 relative">
        {error ? (
          <div className="text-center space-y-5 animate-fade-in-up">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
              <Camera className="h-9 w-9 text-rose-400" />
            </div>
            <p className="text-white/80 text-base">{error}</p>
            <button onClick={() => startCamera("environment")} className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm hover:bg-white/20 transition-all">
              <RotateCcw className="h-4 w-4 inline-block ml-1.5" />
              إعادة المحاولة
            </button>
          </div>
        ) : capturedPreview ? (
          <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in-up">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
              <img src={capturedPreview} alt="الصورة الملتقطة" className="w-full max-h-[55vh] object-contain bg-slate-900/50" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-2xl" />
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={handleRetake} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-medium hover:bg-white/20 transition-all">
                <RotateCcw className="h-4 w-4" />
                إعادة الالتقاط
              </button>
              <button onClick={() => capturedFile && capturedPreview && onCapture(capturedFile, capturedPreview)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-500 text-white font-bold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all">
                <CheckCircle className="h-4 w-4" />
                تأكيد الصورة
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md mx-auto animate-fade-in-up">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
              <video ref={videoRef} autoPlay playsInline muted
                className={`w-full rounded-2xl transition-opacity duration-500 ${isStreaming ? "opacity-100" : "opacity-0"}`}
                style={{ aspectRatio: "4/3", objectFit: "cover" }}
              />
              {!isStreaming && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-800 rounded-2xl">
                  <Loader2 className="h-8 w-8 animate-spin text-teal-400" />
                </div>
              )}
              {/* Corner markers */}
              {isStreaming && (
                <div className="absolute inset-3 pointer-events-none">
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-[3px] border-r-[3px] border-teal-400 rounded-tr-lg" />
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-teal-400 rounded-tl-lg" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-teal-400 rounded-br-lg" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3px] border-l-[3px] border-teal-400 rounded-bl-lg" />
                  {/* Scan line */}
                  <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-l from-transparent via-teal-400 to-transparent opacity-60 animate-scan-line" />
                </div>
              )}
            </div>

            {/* Capture button */}
            <div className="mt-10 flex flex-col items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" style={{ animationDuration: "2s" }} />
                <button onClick={capturePhoto} disabled={!isStreaming}
                  className="relative w-[72px] h-[72px] rounded-full bg-white border-[4px] border-white/80 flex items-center justify-center shadow-xl shadow-black/30 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40">
                  <div className="w-[56px] h-[56px] rounded-full bg-gradient-to-br from-rose-500 to-rose-600 transition-all" />
                </button>
              </div>
              <p className="text-white/40 text-xs mt-1">اضغطي للالتقاط</p>
            </div>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

/* ===================== LOGIN FORM ===================== */
function LoginForm({ onLoginSuccess }: { onLoginSuccess: (admin: AdminInfo) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) { toast.error("يرجى إدخال اسم المستخدم وكلمة المرور"); return; }
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (data.success) { toast.success("مرحباً بك!"); onLoginSuccess(data.data); }
      else { toast.error(data.message || "فشل تسجيل الدخول"); }
    } catch { toast.error("حدث خطأ في الاتصال"); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh] animate-fade-in-up">
      <Card className="border-0 shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Top gradient bar */}
        <div className="h-1.5 bg-gradient-to-l from-teal-500 via-cyan-500 to-blue-500 animate-gradient" />
        <CardHeader className="text-center pb-2 pt-8 px-8">
          <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 flex items-center justify-center shadow-xl shadow-slate-300/50 rotate-3 hover:rotate-0 transition-transform duration-500">
            <Lock className="h-9 w-9 text-teal-400" />
          </div>
          <CardTitle className="text-2xl font-extrabold text-slate-800 tracking-tight">مرحباً بك</CardTitle>
          <CardDescription className="text-slate-400 mt-2 text-sm">سجّل دخولك للوصول إلى لوحة التحكم</CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-600 font-semibold text-sm">اسم المستخدم</Label>
              <div className="relative group">
                <User className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin"
                  className="pr-11 text-right h-12 text-base rounded-xl border-slate-200 focus:border-teal-400 focus:ring-teal-400/20 transition-all" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-600 font-semibold text-sm">كلمة المرور</Label>
              <div className="relative group">
                <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                  className="pr-11 text-right h-12 text-base rounded-xl border-slate-200 focus:border-teal-400 focus:ring-teal-400/20 transition-all" required />
              </div>
            </div>
            <button type="submit" disabled={isLoading}
              className="btn-premium w-full h-12 text-base font-bold text-white rounded-xl shadow-lg">
              <span className="flex items-center justify-center gap-2">
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />}
                {isLoading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
              </span>
            </button>
            <div className="text-center pt-1">
              <p className="text-[11px] text-slate-400 bg-slate-50 rounded-xl py-2.5 px-4 inline-block">
                الدخول التجريبي: <span className="font-mono text-teal-600 font-bold">admin</span> / <span className="font-mono text-teal-600 font-bold">admin123</span>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/* ===================== SUBMIT REQUEST ===================== */
function SubmitRequestForm({ onSuccess }: { onSuccess: () => void }) {
  const [studentName, setStudentName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCameraCapture = (file: File, previewUrl: string) => {
    setSelectedFile(file); setPreview(previewUrl); setShowCamera(false);
    toast.success("تم التقاط الصورة بنجاح!");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("نوع الملف غير مسموح"); return;
    }
    if (file.size > 5 * 1024 * 1024) { toast.error("الحد الأقصى 5 ميجابايت"); return; }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setSelectedFile(null); setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) { toast.error("يرجى إدخال اسم الطالبة"); return; }
    if (!selectedFile) { toast.error("يرجى التقاط أو رفع صورة الهوية"); return; }
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("studentName", studentName.trim());
      formData.append("parentImage", selectedFile);
      const res = await fetch("/api/requests", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) { toast.success("تم إرسال الطلب بنجاح!"); setStudentName(""); clearImage(); onSuccess(); }
      else { toast.error(data.message || "حدث خطأ"); }
    } catch { toast.error("حدث خطأ في الاتصال"); }
    finally { setIsSubmitting(false); }
  };

  return (
    <>
      {showCamera && <CameraCapture onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />}
      <Card className="border-0 shadow-xl max-w-lg mx-auto overflow-hidden animate-fade-in-up">
        <div className="h-1 bg-gradient-to-l from-teal-500 to-cyan-400" />
        <CardHeader className="text-center pb-2 pt-7 px-7">
          <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-100 flex items-center justify-center">
            <Send className="h-8 w-8 text-teal-600" />
          </div>
          <CardTitle className="text-xl font-extrabold text-slate-800">طلب خروج جديد</CardTitle>
          <CardDescription className="text-slate-400 mt-1 text-sm">أدخلي بيانات الطالبة وارفعي صورة الهوية</CardDescription>
        </CardHeader>
        <CardContent className="px-7 pb-7 pt-3">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-600 font-semibold text-sm">اسم الطالبة</Label>
              <div className="relative group">
                <GraduationCap className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                <Input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="أدخلي اسم الطالبة الكامل"
                  className="pr-11 text-right h-12 text-base rounded-xl border-slate-200 focus:border-teal-400 focus:ring-teal-400/20 transition-all" required />
              </div>
            </div>

            <div className="space-y-2.5">
              <Label className="text-slate-600 font-semibold text-sm">صورة الهوية</Label>
              {preview ? (
                <div className="relative rounded-xl overflow-hidden border-2 border-teal-200 bg-teal-50/30 p-3 animate-fade-in-up">
                  <div className="relative inline-block w-full text-center">
                    <img src={preview} alt="معاينة" className="max-h-52 rounded-lg mx-auto shadow-md" />
                    <button type="button" onClick={clearImage}
                      className="absolute top-3 left-3 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 shadow-lg transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-teal-600 font-bold text-center mt-3 flex items-center justify-center gap-1.5">
                    <CheckCircle className="h-4 w-4" />
                    الصورة جاهزة للإرسال
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setShowCamera(true)}
                    className="group flex flex-col items-center gap-2.5 border-2 border-dashed border-teal-200 hover:border-teal-400 hover:bg-teal-50/50 rounded-xl p-5 transition-all duration-300 cursor-pointer">
                    <div className="w-12 h-12 rounded-xl bg-teal-50 group-hover:bg-teal-100 flex items-center justify-center transition-colors">
                      <Camera className="h-6 w-6 text-teal-500" />
                    </div>
                    <span className="text-sm font-bold text-teal-700">التقاط بالكاميرا</span>
                    <span className="text-[11px] text-slate-400">فتح الكاميرا مباشرة</span>
                  </button>
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="group flex flex-col items-center gap-2.5 border-2 border-dashed border-slate-200 hover:border-slate-400 hover:bg-slate-50/50 rounded-xl p-5 transition-all duration-300 cursor-pointer">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 group-hover:bg-slate-100 flex items-center justify-center transition-colors">
                      <Upload className="h-6 w-6 text-slate-500" />
                    </div>
                    <span className="text-sm font-bold text-slate-600">رفع صورة</span>
                    <span className="text-[11px] text-slate-400">اختر من الملفات</span>
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFileChange} className="hidden" />
                </div>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-premium w-full h-12 text-base font-bold text-white rounded-xl shadow-lg disabled:opacity-50">
              <span className="flex items-center justify-center gap-2">
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                {isSubmitting ? "جارٍ الإرسال..." : "إرسال الطلب"}
              </span>
            </button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}

/* ===================== STATUS CHECK ===================== */
function StatusCheckSection() {
  const [searchName, setSearchName] = useState("");
  const [results, setResults] = useState<CheckoutRequest[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchName.trim()) { toast.error("يرجى إدخال اسم الطالبة"); return; }
    setIsSearching(true);
    try {
      const res = await fetch(`/api/requests/status?studentName=${encodeURIComponent(searchName.trim())}`);
      const data = await res.json();
      if (data.success) { setResults(data.data); setHasSearched(true); }
      else { toast.error(data.message || "حدث خطأ"); }
    } catch { toast.error("حدث خطأ في الاتصال"); }
    finally { setIsSearching(false); }
  };

  return (
    <Card className="border-0 shadow-xl max-w-lg mx-auto overflow-hidden animate-fade-in-up">
      <div className="h-1 bg-gradient-to-l from-emerald-500 to-teal-400" />
      <CardHeader className="text-center pb-2 pt-7 px-7">
        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 flex items-center justify-center">
          <Search className="h-8 w-8 text-emerald-600" />
        </div>
        <CardTitle className="text-xl font-extrabold text-slate-800">تتبع حالة الطلب</CardTitle>
        <CardDescription className="text-slate-400 mt-1 text-sm">ابحثي عن حالة طلب الخروج</CardDescription>
      </CardHeader>
      <CardContent className="px-7 pb-7 pt-3">
        <form onSubmit={handleSearch} className="space-y-5">
          <div className="space-y-2">
            <Label className="text-slate-600 font-semibold text-sm">اسم الطالبة</Label>
            <div className="relative group">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
              <Input value={searchName} onChange={(e) => setSearchName(e.target.value)} placeholder="أدخلي اسم الطالبة"
                className="pr-11 text-right h-12 text-base rounded-xl border-slate-200 focus:border-emerald-400 focus:ring-emerald-400/20 transition-all" required />
            </div>
          </div>
          <button type="submit" disabled={isSearching} className="btn-premium w-full h-12 text-base font-bold text-white rounded-xl shadow-lg"
            style={{ background: "linear-gradient(135deg, #059669, #0891b2)" }}>
            <span className="flex items-center justify-center gap-2">
              {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
              {isSearching ? "جارٍ البحث..." : "بحث"}
            </span>
          </button>
        </form>

        {hasSearched && (
          <div className="mt-6 space-y-3 animate-fade-in-up">
            {results.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-xl border border-slate-100">
                <div className="mx-auto w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                  <Search className="h-6 w-6 text-slate-300" />
                </div>
                <p className="text-slate-500 font-semibold">لم يتم العثور على طلبات</p>
                <p className="text-slate-400 text-sm mt-1">تأكدي من صحة اسم الطالبة</p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-500 font-semibold">النتائج ({results.length})</p>
                {results.map((req) => (
                  <div key={req.id} className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-teal-500" />
                        <span className="font-bold text-slate-700">{req.studentName}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mr-6">{formatDate(req.createdAt)}</p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ===================== ADMIN DASHBOARD ===================== */
function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [requests, setRequests] = useState<CheckoutRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/requests");
      const data = await res.json();
      if (data.success) setRequests(data.data);
    } catch { toast.error("حدث خطأ في جلب البيانات"); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests, refreshKey]);

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/requests", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (data.success) { toast.success(status === "approved" ? "تم قبول الطلب ✓" : "تم رفض الطلب"); setRefreshKey((k) => k + 1); }
      else { toast.error(data.message || "حدث خطأ"); }
    } catch { toast.error("حدث خطأ في الاتصال"); }
  };

  const filteredRequests = filterStatus === "all" ? requests : requests.filter((r) => r.status === filterStatus);
  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الطلبات", value: stats.total, icon: <BarChart3 className="h-5 w-5" />, gradient: "from-slate-600 to-slate-800", bg: "bg-slate-50", ring: "ring-slate-200" },
          { label: "قيد الانتظار", value: stats.pending, icon: <Clock className="h-5 w-5" />, gradient: "from-amber-400 to-orange-500", bg: "bg-amber-50", ring: "ring-amber-200" },
          { label: "مقبول", value: stats.approved, icon: <CheckCircle className="h-5 w-5" />, gradient: "from-emerald-400 to-teal-500", bg: "bg-emerald-50", ring: "ring-emerald-200" },
          { label: "مرفوض", value: stats.rejected, icon: <XCircle className="h-5 w-5" />, gradient: "from-rose-400 to-red-500", bg: "bg-rose-50", ring: "ring-rose-200" },
        ].map((stat) => (
          <div key={stat.label} className={`glass-card rounded-2xl p-5 hover:shadow-xl transition-all duration-300 cursor-default group`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-800">{stat.value}</p>
            <p className="text-sm text-slate-400 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Main Table */}
      <Card className="border-0 shadow-xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-extrabold text-slate-800">لوحة إدارة الطلبات</CardTitle>
                <CardDescription className="text-slate-400 text-xs">إدارة ومتابعة طلبات الخروج</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { value: "all", label: "الكل" },
                { value: "pending", label: "قيد الانتظار" },
                { value: "approved", label: "مقبول" },
                { value: "rejected", label: "مرفوض" },
              ].map((f) => (
                <button key={f.value} onClick={() => setFilterStatus(f.value)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200
                    ${filterStatus === f.value
                      ? "bg-slate-800 text-white shadow-md"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    }`}>
                  {f.label}
                </button>
              ))}
              <button onClick={onLogout}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-50 border border-rose-100 transition-all duration-200 flex items-center gap-1">
                <LogOut className="h-3.5 w-3.5" /> خروج
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-20">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <GraduationCap className="h-8 w-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-bold text-lg">لا توجد طلبات</p>
              <p className="text-slate-400 text-sm mt-1">{filterStatus === "all" ? "لم يتم تقديم أي طلبات بعد" : "لا توجد طلبات بهذه الحالة"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 border-none">
                    <TableHead className="text-right text-xs font-bold text-slate-400 uppercase tracking-wider">#</TableHead>
                    <TableHead className="text-right text-xs font-bold text-slate-400 uppercase tracking-wider">الطالبة</TableHead>
                    <TableHead className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider">الهوية</TableHead>
                    <TableHead className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider">الحالة</TableHead>
                    <TableHead className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider">التاريخ</TableHead>
                    <TableHead className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((req, i) => (
                    <TableRow key={req.id} className="border-b border-slate-50 hover:bg-teal-50/20 transition-colors">
                      <TableCell className="text-slate-300 text-sm font-mono">{String(i + 1).padStart(2, "0")}</TableCell>
                      <TableCell className="font-bold text-slate-700">{req.studentName}</TableCell>
                      <TableCell className="text-center">
                        <Dialog>
                          <DialogTrigger asChild>
                            <button className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-800 transition-colors px-2 py-1 rounded-lg hover:bg-teal-50">
                              <Eye className="h-3.5 w-3.5" />
                              عرض
                            </button>
                          </DialogTrigger>
                          <DialogContent className="max-w-lg">
                            <DialogHeader>
                              <DialogTitle className="text-slate-800">صورة هوية {req.studentName}</DialogTitle>
                              <DialogDescription>صورة الهوية المرفقة مع الطلب</DialogDescription>
                            </DialogHeader>
                            <div className="flex justify-center py-4">
                              <img src={req.parentImage} alt="صورة الهوية" className="max-h-[400px] rounded-xl shadow-lg object-contain"
                                onError={(e) => { (e.target as HTMLImageElement).alt = "لم يتم العثور على الصورة"; }} />
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="text-center"><StatusBadge status={req.status} /></TableCell>
                      <TableCell className="text-center text-[11px] text-slate-400">{formatDate(req.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-1.5">
                          {req.status === "pending" ? (
                            <>
                              <button onClick={() => updateStatus(req.id, "approved")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 hover:shadow-md transition-all">
                                <CheckCircle className="h-3.5 w-3.5" /> قبول
                              </button>
                              <button onClick={() => updateStatus(req.id, "rejected")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 hover:shadow-md transition-all">
                                <XCircle className="h-3.5 w-3.5" /> رفض
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-300">تمت المعالجة</span>
                          )}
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
    </div>
  );
}

/* ===================== MAIN PAGE ===================== */
export default function Home() {
  const [activeTab, setActiveTab] = useState("submit");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminInfo, setAdminInfo] = useState<AdminInfo | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success) { setIsAdmin(true); setAdminInfo(data.data); }
      } catch { /* Not authenticated */ }
      finally { setIsCheckingAuth(false); }
    };
    checkAuth();
  }, []);

  const handleLoginSuccess = (admin: AdminInfo) => {
    setIsAdmin(true); setAdminInfo(admin); setActiveTab("admin");
  };

  const handleLogout = () => {
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setIsAdmin(false); setAdminInfo(null); setActiveTab("submit");
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center mesh-bg">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-teal-500 mx-auto" />
          <p className="text-slate-400 text-sm font-medium">جارٍ التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col mesh-bg">
      {/* Floating decorative orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[10%] right-[10%] w-72 h-72 rounded-full bg-teal-200/20 blur-3xl animate-float-slow" />
        <div className="absolute bottom-[15%] left-[5%] w-96 h-96 rounded-full bg-cyan-200/15 blur-3xl animate-float" />
        <div className="absolute top-[50%] right-[60%] w-64 h-64 rounded-full bg-violet-200/10 blur-3xl animate-float-delayed" />
        <div className="absolute bottom-[5%] right-[30%] w-48 h-48 rounded-full bg-amber-200/15 blur-3xl animate-float-slow" />
      </div>

      {/* Header */}
      <header className="relative z-50 glass border-b border-white/40 sticky top-0">
        <div className="max-w-6xl mx-auto px-5 py-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-teal-200/50 animate-gradient">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-800 leading-tight">نبراس - الخروج الذكي للطالبات</h1>
                <p className="text-[11px] text-slate-400 font-medium">نظام إدارة طلبات الخروج</p>
              </div>
            </div>

            {isAdmin && adminInfo && (
              <div className="flex items-center gap-2.5">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Shield className="h-3 w-3" />
                  {adminInfo.username}
                </span>
                <button onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-50 border border-rose-100 transition-all">
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">خروج</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 relative z-10 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Custom Tab Buttons */}
            <div className="flex items-center justify-center mb-8">
              <div className="inline-flex items-center bg-white/70 backdrop-blur-lg rounded-2xl p-1.5 shadow-xl shadow-slate-200/50 border border-white/50">
                {[
                  { value: "submit", label: "إرسال طلب", icon: <Send className="h-4 w-4" />, activeBg: "bg-gradient-to-l from-teal-500 to-cyan-500" },
                  { value: "status", label: "تتبع الطلب", icon: <Search className="h-4 w-4" />, activeBg: "bg-gradient-to-l from-emerald-500 to-teal-500" },
                  { value: "admin", label: "لوحة الإدارة", icon: <Shield className="h-4 w-4" />, activeBg: "bg-gradient-to-l from-slate-700 to-slate-900" },
                ].map((tab) => (
                  <button key={tab.value} onClick={() => setActiveTab(tab.value)}
                    className={`relative flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300
                      ${activeTab === tab.value
                        ? `${tab.activeBg} text-white shadow-lg`
                        : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
                      }`}>
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden text-xs">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Hidden TabsList/Content for accessibility */}
            <TabsList className="sr-only"><TabsTrigger value="submit">submit</TabsTrigger><TabsTrigger value="status">status</TabsTrigger><TabsTrigger value="admin">admin</TabsTrigger></TabsList>

            <TabsContent value="submit"><SubmitRequestForm onSuccess={() => {}} /></TabsContent>
            <TabsContent value="status"><StatusCheckSection /></TabsContent>
            <TabsContent value="admin">
              {isAdmin ? <AdminDashboard onLogout={handleLogout} /> : <LoginForm onLoginSuccess={handleLoginSuccess} />}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-auto">
        <div className="glass border-t border-white/40">
          <div className="max-w-6xl mx-auto px-5 py-5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-400 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-sm font-medium">الخروج الذكي للطالبات</span>
                <span className="text-slate-300 text-xs">© {new Date().getFullYear()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300 text-xs">
                <FileCheck className="h-3.5 w-3.5" />
                <span>نظام إلكتروني آمن لإدارة طلبات الخروج</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
