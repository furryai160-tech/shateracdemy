'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Users, CheckCircle, XCircle, Search, Save,
  RefreshCw, ClipboardCheck, AlertTriangle, ShieldCheck
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';

interface Teacher {
  id: string;
  name: string;
  subdomain: string;
  subject: string;
  studentCount: number;
}

interface Student {
  id: string;
  name: string;
  phone: string;
  gradeLevel: string;
}

function getToken() {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('token') ||
    document.cookie.match(/token=([^;]+)/)?.[1] ||
    ''
  );
}

export default function ManualAttendancePage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submittingStatus, setSubmittingStatus] = useState<Record<string, 'loading' | 'success' | 'error' | null>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});

  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');

  const fetchTeachers = useCallback(async () => {
    setLoadingTeachers(true);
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
      setLoadingTeachers(false);
    }
  }, []);

  const fetchStudents = useCallback(async (tenantId: string) => {
    setLoadingStudents(true);
    try {
      const res = await fetch(`${API_BASE}/attendance/admin/students/${tenantId}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      } else {
        setStudents([]);
      }
    } catch (e) {
      console.error(e);
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleSelectTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setStudentSearch('');
    fetchStudents(teacher.id);
  };

  const markAttendance = async (studentId: string) => {
    if (!selectedTeacher) return;
    
    setSubmittingStatus((prev) => ({ ...prev, [studentId]: 'loading' }));
    setMessages((prev) => ({ ...prev, [studentId]: '' }));

    try {
      const res = await fetch(`${API_BASE}/attendance/admin/manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          studentId,
          tenantId: selectedTeacher.id,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmittingStatus((prev) => ({ ...prev, [studentId]: 'success' }));
        setMessages((prev) => ({ ...prev, [studentId]: 'تم تسجيل الحضور' }));
        setTimeout(() => {
          setSubmittingStatus((prev) => ({ ...prev, [studentId]: null }));
        }, 3000);
      } else {
        setSubmittingStatus((prev) => ({ ...prev, [studentId]: 'error' }));
        setMessages((prev) => ({ ...prev, [studentId]: data.message || 'حدث خطأ' }));
      }
    } catch (e) {
      setSubmittingStatus((prev) => ({ ...prev, [studentId]: 'error' }));
      setMessages((prev) => ({ ...prev, [studentId]: 'تعذر الاتصال بالخادم' }));
    }
  };

  const filteredTeachers = teachers.filter(
    (t) => t.name.toLowerCase().includes(teacherSearch.toLowerCase()) || 
           (t.subject && t.subject.toLowerCase().includes(teacherSearch.toLowerCase()))
  );

  const filteredStudents = students.filter(
    (s) => s.name?.toLowerCase().includes(studentSearch.toLowerCase()) || 
           (s.phone && s.phone.includes(studentSearch))
  );

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck className="text-indigo-600" size={32} />
            تسجيل الحضور اليدوي
          </h1>
          <p className="text-slate-500 mt-1">
            تسجيل حضور الطلاب نيابة عنهم (كأنهم قاموا بمسح الباركود)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Teachers List */}
        <div className="md:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-220px)]">
          <div className="p-4 border-b border-slate-100 shrink-0">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ابحث عن مدرس (الاسم أو المادة)..."
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                className="w-full pr-9 pl-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all font-medium"
              />
            </div>
          </div>

          <div className="overflow-y-auto flex-1 custom-scrollbar">
            {loadingTeachers ? (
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
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-inner">
                    {teacher.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate">{teacher.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{teacher.subject || 'بدون مادة'}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Students List */}
        <div className="md:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-220px)]">
          {!selectedTeacher ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <ClipboardCheck size={64} className="mb-4 opacity-30 text-indigo-500" />
              <p className="text-xl font-bold text-slate-600">اختر مدرسًا لعرض الطلاب</p>
              <p className="text-sm mt-2 text-slate-400">قم بتحديد المدرس من القائمة الجانبية لبدء تسجيل الحضور</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="p-4 border-b border-slate-100 bg-slate-50 shrink-0">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <h2 className="font-black text-slate-800 text-lg">
                      طلاب <span className="text-indigo-600">{selectedTeacher.name}</span>
                    </h2>
                    <p className="text-sm text-slate-500">
                      عدد الطلاب: <span className="font-bold text-slate-700">{students.length}</span>
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="بحث باسم الطالب أو رقم الهاتف..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full pr-9 pl-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* List */}
              <div className="overflow-y-auto flex-1 custom-scrollbar p-2">
                {loadingStudents ? (
                  <div className="flex items-center justify-center py-20">
                    <RefreshCw className="animate-spin text-indigo-500" size={32} />
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <Users size={48} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium text-lg">لم يتم العثور على طلاب</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredStudents.map((student) => {
                      const status = submittingStatus[student.id];
                      const message = messages[student.id];

                      return (
                        <div
                          key={student.id}
                          className={`p-4 rounded-xl border transition-all ${
                            status === 'success'
                              ? 'bg-emerald-50 border-emerald-200 shadow-sm'
                              : status === 'error'
                              ? 'bg-red-50 border-red-200'
                              : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-md'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-slate-800 text-base">{student.name}</h3>
                              <p className="text-sm text-slate-500 mt-1 font-medium">{student.gradeLevel || 'غير محدد'}</p>
                              {student.phone && (
                                <p className="text-xs text-slate-400 font-mono mt-1">{student.phone}</p>
                              )}
                            </div>
                            
                            <button
                              onClick={() => markAttendance(student.id)}
                              disabled={status === 'loading'}
                              className={`shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                status === 'loading'
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  : status === 'success'
                                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20'
                              }`}
                            >
                              {status === 'loading' ? (
                                <RefreshCw size={18} className="animate-spin" />
                              ) : status === 'success' ? (
                                <CheckCircle size={18} />
                              ) : (
                                <Save size={18} />
                              )}
                              {status === 'success' ? 'تم الحضور' : 'تسجيل حضور'}
                            </button>
                          </div>
                          
                          {/* Message */}
                          {message && (
                            <div className={`mt-3 text-xs font-bold flex items-center gap-1.5 ${
                              status === 'success' ? 'text-emerald-600' : 'text-red-500'
                            }`}>
                              {status === 'error' && <AlertTriangle size={14} />}
                              {message}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
