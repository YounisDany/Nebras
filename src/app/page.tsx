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
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface CheckoutRequest {
  id: string;
  studentName: string;
  parentImage: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
    pending: {
      label: "قيد الانتظار",
      className: "bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200",
      icon: <Clock className="h-3 w-3 ml-1" />,
    },
    approved: {
      label: "مقبول",
      className: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200",
      icon: <CheckCircle className="h-3 w-3 ml-1" />,
    },
    rejected: {
      label: "مرفوض",
      className: "bg-red-100 text-red-800 hover:bg-red-100 border-red-200",
      icon: <XCircle className="h-3 w-3 ml-1" />,
    },
  };

  const { label, className, icon } = config[status] || config.pending;

  return (
    <Badge variant="outline" className={`font-medium gap-1 px-3 py-1 ${className}`}>
      {icon}
      {label}
    </Badge>
  );
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/* ===================== SUBMIT REQUEST COMPONENT ===================== */
function SubmitRequestForm({ onSuccess }: { onSuccess: () => void }) {
  const [studentName, setStudentName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("نوع الملف غير مسموح. يُرجى رفع صورة (JPG, PNG, WebP, GIF)");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentName.trim()) {
      toast.error("يرجى إدخال اسم الطالبة");
      return;
    }

    if (!selectedFile) {
      toast.error("يرجى رفع صورة الهوية");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("studentName", studentName.trim());
      formData.append("parentImage", selectedFile);

      const res = await fetch("/api/requests", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        toast.success(data.message || "تم إرسال الطلب بنجاح!");
        setStudentName("");
        setSelectedFile(null);
        setPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        onSuccess();
      } else {
        toast.error(data.message || "حدث خطأ أثناء إرسال الطلب");
      }
    } catch {
      toast.error("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-3 w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
          <Send className="h-8 w-8 text-blue-600" />
        </div>
        <CardTitle className="text-2xl font-bold text-gray-800">إرسال طلب خروج</CardTitle>
        <CardDescription className="text-gray-500 mt-1">
          قومي بتعبئة البيانات المطلوبة لإرسال طلب الخروج
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student Name */}
          <div className="space-y-2">
            <Label htmlFor="studentName" className="text-gray-700 font-semibold text-sm">
              اسم الطالبة
            </Label>
            <div className="relative">
              <GraduationCap className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="studentName"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="أدخلي اسم الطالبة الكامل"
                className="pr-10 text-right h-12 text-base border-gray-200 focus:border-blue-500"
                required
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold text-sm">صورة الهوية</Label>
            <div
              className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200
                ${preview ? "border-blue-400 bg-blue-50/50" : "border-gray-300 hover:border-blue-400 hover:bg-blue-50/30"}`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              {preview ? (
                <div className="space-y-3">
                  <div className="relative inline-block">
                    <img
                      src={preview}
                      alt="معاينة الصورة"
                      className="max-h-48 rounded-lg mx-auto shadow-md"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        setPreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="absolute -top-2 -left-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-blue-600 font-medium">
                    {selectedFile?.name}
                  </p>
                  <p className="text-xs text-gray-500">اضغطي لتغيير الصورة</p>
                </div>
              ) : (
                <div className="space-y-3 py-4">
                  <div className="mx-auto w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                    <Upload className="h-7 w-7 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-gray-600 font-medium">اضغطي لرفع صورة الهوية</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP, GIF - الحد الأقصى 5 ميجابايت</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-13 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200 transition-all duration-200 rounded-xl"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin ml-2" />
                جارٍ الإرسال...
              </>
            ) : (
              <>
                <Send className="h-5 w-5 ml-2" />
                إرسال الطلب
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

/* ===================== STATUS CHECK COMPONENT ===================== */
function StatusCheckSection() {
  const [searchName, setSearchName] = useState("");
  const [results, setResults] = useState<CheckoutRequest[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchName.trim()) {
      toast.error("يرجى إدخال اسم الطالبة");
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(`/api/requests/status?studentName=${encodeURIComponent(searchName.trim())}`);
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
        setHasSearched(true);
      } else {
        toast.error(data.message || "حدث خطأ أثناء البحث");
      }
    } catch {
      toast.error("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-3 w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
          <Search className="h-8 w-8 text-emerald-600" />
        </div>
        <CardTitle className="text-2xl font-bold text-gray-800">تتبع حالة الطلب</CardTitle>
        <CardDescription className="text-gray-500 mt-1">
          أدخلي اسم الطالبة للاطلاع على حالة الطلب
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSearch} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="searchName" className="text-gray-700 font-semibold text-sm">
              اسم الطالبة
            </Label>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="searchName"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="أدخلي اسم الطالبة"
                className="pr-10 text-right h-12 text-base border-gray-200 focus:border-emerald-500"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSearching}
            className="w-full h-12 text-base font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 transition-all duration-200 rounded-xl"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin ml-2" />
                جارٍ البحث...
              </>
            ) : (
              <>
                <Search className="h-5 w-5 ml-2" />
                بحث
              </>
            )}
          </Button>
        </form>

        {/* Results */}
        {hasSearched && (
          <div className="mt-6 space-y-4">
            {results.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-xl">
                <div className="mx-auto w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                  <Search className="h-7 w-7 text-gray-300" />
                </div>
                <p className="text-gray-500 font-medium">لم يتم العثور على طلبات</p>
                <p className="text-gray-400 text-sm mt-1">تأكدي من صحة اسم الطالبة</p>
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700">النتائج ({results.length})</h3>
                {results.map((req) => (
                  <Card key={req.id} className="border border-gray-100 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 text-gray-400" />
                            <span className="font-semibold text-gray-800">{req.studentName}</span>
                          </div>
                          <p className="text-xs text-gray-400">{formatDate(req.createdAt)}</p>
                        </div>
                        <StatusBadge status={req.status} />
                      </div>
                    </CardContent>
                  </Card>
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
function AdminDashboard() {
  const [requests, setRequests] = useState<CheckoutRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/requests");
      const data = await res.json();
      if (data.success) {
        setRequests(data.data);
      }
    } catch {
      toast.error("حدث خطأ في جلب البيانات");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success(
          status === "approved" ? "تم قبول الطلب بنجاح" : "تم رفض الطلب"
        );
        fetchRequests();
      } else {
        toast.error(data.message || "حدث خطأ");
      }
    } catch {
      toast.error("حدث خطأ في الاتصال");
    }
  };

  const filteredRequests =
    filterStatus === "all"
      ? requests
      : requests.filter((r) => r.status === filterStatus);

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "إجمالي الطلبات", value: stats.total, color: "bg-blue-500", lightColor: "bg-blue-50 text-blue-700" },
          { label: "قيد الانتظار", value: stats.pending, color: "bg-amber-500", lightColor: "bg-amber-50 text-amber-700" },
          { label: "مقبول", value: stats.approved, color: "bg-emerald-500", lightColor: "bg-emerald-50 text-emerald-700" },
          { label: "مرفوض", value: stats.rejected, color: "bg-red-500", lightColor: "bg-red-50 text-red-700" },
        ].map((stat) => (
          <Card key={stat.label} className="border-0 shadow-md overflow-hidden relative">
            <div className={`absolute top-0 right-0 left-0 h-1 ${stat.color}`} />
            <CardContent className="p-4 pt-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.lightColor.split(" ")[1] || "text-gray-800"}`}>
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Shield className="h-6 w-6 text-blue-600" />
                لوحة إدارة الطلبات
              </CardTitle>
              <CardDescription className="mt-1">إدارة ومتابعة طلبات خروج الطالبات</CardDescription>
            </div>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: "all", label: "الكل" },
                { value: "pending", label: "قيد الانتظار" },
                { value: "approved", label: "مقبول" },
                { value: "rejected", label: "مرفوض" },
              ].map((f) => (
                <Button
                  key={f.value}
                  variant={filterStatus === f.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterStatus(f.value)}
                  className={
                    filterStatus === f.value
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "text-gray-600 hover:text-blue-600"
                  }
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 pb-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-16">
              <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <GraduationCap className="h-8 w-8 text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium text-lg">لا توجد طلبات</p>
              <p className="text-gray-400 text-sm mt-1">
                {filterStatus === "all"
                  ? "لم يتم تقديم أي طلبات بعد"
                  : `لا توجد طلبات بهذه الحالة`}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80">
                    <TableHead className="text-right font-bold text-gray-600">الطالبة</TableHead>
                    <TableHead className="text-center font-bold text-gray-600">صورة الهوية</TableHead>
                    <TableHead className="text-center font-bold text-gray-600">الحالة</TableHead>
                    <TableHead className="text-center font-bold text-gray-600">التاريخ</TableHead>
                    <TableHead className="text-center font-bold text-gray-600">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((req) => (
                    <TableRow key={req.id} className="hover:bg-blue-50/30 transition-colors">
                      <TableCell className="font-semibold text-gray-800">{req.studentName}</TableCell>
                      <TableCell className="text-center">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800">
                              <ImageIcon className="h-4 w-4 ml-1" />
                              عرض
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-lg">
                            <DialogHeader>
                              <DialogTitle>صورة هوية {req.studentName}</DialogTitle>
                              <DialogDescription>صورة الهوية المرفقة مع الطلب</DialogDescription>
                            </DialogHeader>
                            <div className="flex justify-center py-4">
                              <img
                                src={req.parentImage}
                                alt="صورة الهوية"
                                className="max-h-[400px] rounded-lg shadow-md object-contain"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "";
                                  (e.target as HTMLImageElement).alt = "لم يتم العثور على الصورة";
                                }}
                              />
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge status={req.status} />
                      </TableCell>
                      <TableCell className="text-center text-sm text-gray-500">
                        {formatDate(req.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {req.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => updateStatus(req.id, "approved")}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                              >
                                <CheckCircle className="h-4 w-4" />
                                قبول
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => updateStatus(req.id, "rejected")}
                                className="gap-1"
                              >
                                <XCircle className="h-4 w-4" />
                                رفض
                              </Button>
                            </>
                          )}
                          {req.status !== "pending" && (
                            <span className="text-xs text-gray-400">تم المعالجة</span>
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

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-indigo-50/30">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-200">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800 leading-tight">الخروج الذكي للطالبات</h1>
                <p className="text-xs text-gray-400">نظام إدارة طلبات الخروج</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3 h-14 bg-white shadow-md rounded-2xl p-1.5 mb-8">
              <TabsTrigger
                value="submit"
                className="rounded-xl text-sm font-semibold data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-200 transition-all duration-200 py-2.5"
              >
                <Send className="h-4 w-4 ml-1.5 hidden sm:inline-block" />
                إرسال طلب
              </TabsTrigger>
              <TabsTrigger
                value="status"
                className="rounded-xl text-sm font-semibold data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-emerald-200 transition-all duration-200 py-2.5"
              >
                <Search className="h-4 w-4 ml-1.5 hidden sm:inline-block" />
                تتبع الطلب
              </TabsTrigger>
              <TabsTrigger
                value="admin"
                className="rounded-xl text-sm font-semibold data-[state=active]:bg-gray-800 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-gray-200 transition-all duration-200 py-2.5"
              >
                <Shield className="h-4 w-4 ml-1.5 hidden sm:inline-block" />
                لوحة الإدارة
              </TabsTrigger>
            </TabsList>

            <TabsContent value="submit">
              <div className="max-w-lg mx-auto">
                <SubmitRequestForm onSuccess={() => {}} />
              </div>
            </TabsContent>

            <TabsContent value="status">
              <div className="max-w-lg mx-auto">
                <StatusCheckSection />
              </div>
            </TabsContent>

            <TabsContent value="admin">
              <AdminDashboard />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <GraduationCap className="h-4 w-4" />
              <span>تطبيق الخروج الذكي للطالبات © {new Date().getFullYear()}</span>
            </div>
            <p className="text-xs text-gray-400">
              نظام إلكتروني لإدارة طلبات الخروج
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
