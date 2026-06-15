'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Users, ChevronRight, ChevronDown, Phone, MessageSquare,
  ClipboardCheck, BookOpen, Trophy, Calendar, Send,
  CheckCircle, XCircle, AlertTriangle, RefreshCw, Search
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';

interface Teacher {
  id: string;
  name: string;
  subdomain: string;
  subject: string;
  mobileNumber: string;
  studentCount: number;
  isActive: boolean;
}

interface QuizResult {
  title: string;
  score: number;
  totalScore: number;
  passed: boolean;
}

interface Student {
  id: string;
  name: string;
  phone: string;
  parentPhone: string;
  gradeLevel: string;
  courses: string[];
  attendanceCount: number;
  lastAttendance: string | null;
  quizResults: QuizResult[];
}

interface TeacherDetails {
  tenantId: string;
  teacherName: string;
  totalSessions: number;
  students: Student[];
}

function getToken() {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('token') ||
    document.cookie.match(/token=([^;]+)/)?.[1] ||
    ''
  );
}

export default function AttendancePage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [teacherDetails, setTeacherDetails] = useState<TeacherDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [sendingReport, setSendingReport] = useState<string | null>(null);
  const [reportStatus, setReportStatus] = useState<Record<string, 'success' | 'error'>>({});
  const [whatsappStatus, setWhatsappStatus] = useState<'connected' | 'disconnected' | 'loading'>('loading');

  // جلب المدرسين
  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/attendance/teachers`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTeachers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  // جلب تفاصيل مدرس
  const fetchTeacherDetails = useCallback(async (tenantId: string) => {
    setDetailsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/attendance/students/${tenantId}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTeacherDetails(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDetailsLoading(false);
    }
  }, []);

  // التحقق من حالة الواتساب
  const checkWhatsapp = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/whatsapp/status`);
      if (res.ok) {
        const data = await res.json();
        setWhatsappStatus(data.status === 'connected' ? 'connected' : 'disconnected');
      }
    } catch {
      setWhatsappStatus('disconnected');
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
    checkWhatsapp();
  }, [fetchTeachers, checkWhatsapp]);

  const handleSelectTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    fetchTeacherDetails(teacher.id);
  };

  // إرسال تقرير لولي أمر
  const sendReport = async (student: Student) => {
    if (!selectedTeacher || !student.parentPhone) return;
    setSendingReport(student.id);
    try {
      const res = await fetch(`${API_BASE}/whatsapp/send-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          parentPhone: student.parentPhone,
          studentName: student.name,
          teacherName: selectedTeacher.name,
          attendanceCount: student.attendanceCount,
          totalSessions: teacherDetails?.totalSessions || 0,
          courses: student.courses,
          quizResults: student.quizResults,
          lastAttendance: student.lastAttendance,
        }),
      });
      const data = await res.json();
      setReportStatus((prev) => ({
        ...prev,
        [student.id]: data.success ? 'success' : 'error',
      }));
    } catch {
      setReportStatus((prev) => ({ ...prev, [student.id]: 'error' }));
    } finally {
      setSendingReport(null);
    }
  };

  // إرسال تقارير لكل الطلاب
  const sendAllReports = async () => {
    if (!teacherDetails) return;
    for (const student of teacherDetails.students) {
      if (student.parentPhone) {
        await sendReport(student);
        await new Promise((r) => setTimeout(r, 1500)); // تأخير بين الرسائل
      }
    }
  };

  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.subject?.toLowerCase().includes(search.toLowerCase()),
  );

  const getAttendanceRate = (s: Student) =>
    teacherDetails?.totalSessions
      ? Math.round((s.attendanceCount / teacherDetails.totalSessions) * 100)
      : 0;

  const getAttendanceColor = (rate: number) =>
    rate >= 75 ? 'text-emerald-400' : rate >= 50 ? 'text-amber-400' : 'text-red-400';

  const getAttendanceBg = (rate: number) =>
    rate >= 75 ? 'bg-emerald-500/10 border-emerald-500/20' : rate >= 50 ? 'bg-amber-500/10 border-amber-500/20' : 'bg-red-500/10 border-red-500/20';

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            🎓 الحضور والطلاب
          </h1>
          <p className="text-slate-500 mt-1">إدارة سجلات الحضور وإرسال تقارير لأولياء الأمور</p>
        </div>

        {/* WhatsApp Status */}
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold ${
            whatsappStatus === 'connected'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div
            className={`w-2.5 h-2.5 rounded-full animate-pulse ${
              whatsappStatus === 'connected' ? 'bg-emerald-500' : 'bg-red-500'
            }`}
          />
          واتساب {whatsappStatus === 'connected' ? 'متصل ✅' : 'غير متصل ❌'}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Teachers List */}
        <div className="col-span-4 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ابحث عن مدرس..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pr-9 pl-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
              />
            </div>
          </div>

          <div className="overflow-y-auto max-h-[calc(100vh-280px)]">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <RefreshCw className="animate-spin text-indigo-500" size={28} />
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Users size={40} className="mx-auto mb-3 opacity-40" />
                <p>لا يوجد مدرسون</p>
              </div>
            ) : (
              filteredTeachers.map((teacher) => (
                <button
                  key={teacher.id}
                  onClick={() => handleSelectTeacher(teacher)}
                  className={`w-full text-right p-4 flex items-center gap-3 border-b border-slate-50 transition-colors hover:bg-indigo-50/50 ${
                    selectedTeacher?.id === teacher.id
                      ? 'bg-indigo-50 border-r-4 border-r-indigo-500'
                      : ''
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {teacher.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate">{teacher.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{teacher.subject || 'بدون مادة'}</p>
                  </div>
                  <div className="text-left shrink-0">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                      {teacher.studentCount} طالب
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Students Details */}
        <div className="col-span-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {!selectedTeacher ? (
            <div className="flex flex-col items-center justify-center h-full py-24 text-slate-400">
              <ClipboardCheck size={56} className="mb-4 opacity-30" />
              <p className="text-lg font-medium">اختر مدرسًا لعرض طلابه</p>
              <p className="text-sm mt-1">انقر على أي مدرس من القائمة على اليمين</p>
            </div>
          ) : (
            <>
              {/* Teacher Header */}
              <div className="p-5 border-b border-slate-100 bg-gradient-to-l from-indigo-50 to-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-xl">
                      {selectedTeacher.name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="font-black text-slate-800 text-lg">{selectedTeacher.name}</h2>
                      <p className="text-sm text-slate-500">
                        {selectedTeacher.subject} •{' '}
                        <span className="text-indigo-600 font-bold">
                          {teacherDetails?.totalSessions || 0} جلسة
                        </span>{' '}
                        •{' '}
                        <span className="text-emerald-600 font-bold">
                          {teacherDetails?.students.length || 0} طالب
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={sendAllReports}
                    disabled={whatsappStatus !== 'connected' || detailsLoading}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-l from-green-600 to-emerald-500 text-white rounded-xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                  >
                    <Send size={16} />
                    إرسال تقرير للكل
                  </button>
                </div>
              </div>

              {/* Students Table */}
              {detailsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <RefreshCw className="animate-spin text-indigo-500" size={32} />
                </div>
              ) : !teacherDetails || teacherDetails.students.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <Users size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="font-medium">لا يوجد طلاب مسجلون عند هذا المدرس</p>
                </div>
              ) : (
                <div className="overflow-auto max-h-[calc(100vh-320px)]">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 sticky top-0 z-10">
                      <tr>
                        <th className="text-right px-4 py-3 font-bold text-slate-600">الطالب</th>
                        <th className="text-center px-4 py-3 font-bold text-slate-600">الحضور</th>
                        <th className="text-center px-4 py-3 font-bold text-slate-600">الاختبارات</th>
                        <th className="text-center px-4 py-3 font-bold text-slate-600">ولي الأمر</th>
                        <th className="text-center px-4 py-3 font-bold text-slate-600">تقرير</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {teacherDetails.students.map((student) => {
                        const rate = getAttendanceRate(student);
                        const avgScore =
                          student.quizResults.length > 0
                            ? Math.round(
                                student.quizResults.reduce(
                                  (s, q) => s + (q.score / q.totalScore) * 100,
                                  0,
                                ) / student.quizResults.length,
                              )
                            : null;

                        return (
                          <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                            {/* Student Info */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-600 font-bold text-sm shrink-0">
                                  {student.name?.charAt(0) || '?'}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-800">{student.name}</p>
                                  <p className="text-xs text-slate-400">
                                    {student.gradeLevel || 'غير محدد'} •{' '}
                                    {student.courses.slice(0, 1).join(', ')}
                                    {student.courses.length > 1 && ` +${student.courses.length - 1}`}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Attendance */}
                            <td className="px-4 py-3 text-center">
                              <div className={`inline-flex flex-col items-center px-3 py-1.5 rounded-xl border ${getAttendanceBg(rate)}`}>
                                <span className={`font-black text-lg leading-none ${getAttendanceColor(rate)}`}>
                                  {rate}%
                                </span>
                                <span className="text-xs text-slate-500 mt-0.5">
                                  {student.attendanceCount}/{teacherDetails.totalSessions}
                                </span>
                              </div>
                            </td>

                            {/* Quiz Results */}
                            <td className="px-4 py-3 text-center">
                              {avgScore !== null ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <Trophy size={14} className={avgScore >= 50 ? 'text-amber-500' : 'text-slate-400'} />
                                  <span className={`font-bold ${avgScore >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                                    {avgScore}%
                                  </span>
                                  <span className="text-xs text-slate-400">
                                    ({student.quizResults.length} امتحان)
                                  </span>
                                </div>
                              ) : (
                                <span className="text-slate-300 text-xs">لا يوجد</span>
                              )}
                            </td>

                            {/* Parent Phone */}
                            <td className="px-4 py-3 text-center">
                              {student.parentPhone ? (
                                <div className="flex items-center justify-center gap-1.5 text-slate-600">
                                  <Phone size={13} className="text-slate-400" />
                                  <span className="font-mono text-xs">{student.parentPhone}</span>
                                </div>
                              ) : (
                                <span className="text-slate-300 text-xs">غير مسجل</span>
                              )}
                            </td>

                            {/* Send Report */}
                            <td className="px-4 py-3 text-center">
                              {student.parentPhone ? (
                                <button
                                  onClick={() => sendReport(student)}
                                  disabled={
                                    sendingReport === student.id ||
                                    whatsappStatus !== 'connected'
                                  }
                                  className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                                  style={{
                                    background:
                                      reportStatus[student.id] === 'success'
                                        ? 'rgb(16 185 129 / 0.1)'
                                        : reportStatus[student.id] === 'error'
                                        ? 'rgb(239 68 68 / 0.1)'
                                        : 'rgb(37 99 235 / 0.08)',
                                    color:
                                      reportStatus[student.id] === 'success'
                                        ? '#10b981'
                                        : reportStatus[student.id] === 'error'
                                        ? '#ef4444'
                                        : '#2563eb',
                                  }}
                                >
                                  {sendingReport === student.id ? (
                                    <RefreshCw size={12} className="animate-spin" />
                                  ) : reportStatus[student.id] === 'success' ? (
                                    <CheckCircle size={12} />
                                  ) : reportStatus[student.id] === 'error' ? (
                                    <XCircle size={12} />
                                  ) : (
                                    <MessageSquare size={12} />
                                  )}
                                  {sendingReport === student.id
                                    ? 'جاري...'
                                    : reportStatus[student.id] === 'success'
                                    ? 'أُرسل'
                                    : reportStatus[student.id] === 'error'
                                    ? 'فشل'
                                    : 'إرسال'}
                                </button>
                              ) : (
                                <span className="text-slate-300 text-xs">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* WhatsApp Warning */}
      {whatsappStatus === 'disconnected' && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
          <AlertTriangle className="text-amber-500 shrink-0" size={20} />
          <div>
            <p className="font-bold text-amber-800 text-sm">الواتساب غير متصل</p>
            <p className="text-amber-600 text-xs mt-0.5">
              لإرسال التقارير، قم بربط الواتساب من خلال{' '}
              <a
                href={`${API_BASE}/whatsapp/qr`}
                target="_blank"
                rel="noreferrer"
                className="underline font-bold"
              >
                هذا الرابط
              </a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
