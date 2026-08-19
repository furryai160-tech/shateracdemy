'use client';

import { useState, useEffect } from 'react';
import { 
    User, Mail, Phone, MapPin, GraduationCap, 
    BookOpen, Hash, Edit2, Lock, Settings 
} from 'lucide-react';

export default function StudentSettingsPage() {
    const [user, setUser] = useState<any>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
        const savedAvatar = localStorage.getItem('user_avatar');
        if (savedAvatar) {
            setAvatarPreview(savedAvatar);
        }
    }, []);

    if (!user) return <div className="p-12 text-center text-teal-700 animate-pulse font-bold text-lg">جاري التحميل...</div>;

    const translateGrade = (grade: string) => {
        const isYasynx = Boolean(
            user?.tenantSubdomain === 'yasynx' ||
            user?.tenant?.subdomain === 'yasynx' ||
            (typeof window !== 'undefined' && (
                window.location.hostname.includes('yasynx') ||
                window.location.hostname.includes('yaseen') ||
                localStorage.getItem('tenant_subdomain') === 'yasynx'
            ))
        );

        if (isYasynx) {
            if (grade === 'SECONDARY_1' || grade === 'BAC_1') return 'أولى بكالوريا';
            if (grade === 'SECONDARY_2' || grade === 'BAC_2') return 'تانية بكالوريا';
            if (grade === 'SECONDARY_3' || grade === 'BAC_3') return 'تالتة بكالوريا';
        }

        const map: any = {
            'PRIMARY_1': 'الصف الأول الابتدائي',
            'PRIMARY_2': 'الصف الثاني الابتدائي',
            'PRIMARY_3': 'الصف الثالث الابتدائي',
            'PRIMARY_4': 'الصف الرابع الابتدائي',
            'PRIMARY_5': 'الصف الخامس الابتدائي',
            'PRIMARY_6': 'الصف السادس الابتدائي',
            'PREP_1': 'الصف الأول الإعدادي',
            'PREP_2': 'الصف الثاني الإعدادي',
            'PREP_3': 'الصف الثالث الإعدادي',
            'SECONDARY_1': 'الصف الأول الثانوي',
            'SECONDARY_2': 'الصف الثاني الثانوي',
            'SECONDARY_3': 'الصف الثالث الثانوي (3 ثانوي 2026)',
            'BAC_1': 'أولى بكالوريا',
            'BAC_2': 'تانية بكالوريا',
            'BAC_3': 'تالتة بكالوريا'
        };
        return map[grade] || grade || 'عام';
    };

    const handleImageUpload = (e: any) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingAvatar(true);
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            setAvatarPreview(base64String);
            localStorage.setItem('user_avatar', base64String);
            setUploadingAvatar(false);
            window.dispatchEvent(new Event('avatarChanged'));
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-4xl" dir="rtl">
            <h1 className="text-2xl font-extrabold mb-8 text-slate-800 hidden md:block border-b border-slate-200 pb-5">
                الملف الشخصي
            </h1>

            {/* Top Profile Header */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm px-8 py-8 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                    <input 
                        type="file" 
                        accept="image/*" 
                        id="avatar-upload" 
                        className="hidden" 
                        onChange={handleImageUpload}
                    />
                    <label 
                        htmlFor="avatar-upload"
                        className="flex items-center justify-center gap-2 px-8 py-3 rounded-full border border-teal-700 text-teal-700 font-bold hover:bg-teal-50 transition-colors text-sm shrink-0 md:order-1 shadow-sm cursor-pointer"
                    >
                        {uploadingAvatar ? (
                            <div className="w-4 h-4 rounded-full border-2 border-teal-700 border-t-transparent animate-spin"></div>
                        ) : (
                            <Edit2 size={16} />
                        )}
                        تعديل الصورة الشخصية
                    </label>
                </div>
                
                <div className="flex items-center gap-6 text-right md:order-2 md:ml-auto">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{user.name}</h2>
                        <p className="text-slate-500 text-sm font-semibold mt-1">{translateGrade(user.gradeLevel)}</p>
                    </div>
                    <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center text-teal-700/40 shrink-0 shadow-inner overflow-hidden border border-slate-100">
                        {avatarPreview ? (
                            <img src={avatarPreview} alt="User Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <User size={36} fill="currentColor" strokeWidth={0} />
                        )}
                    </div>
                </div>
            </div>

            {/* Forms Fields Layout */}
            <div className="space-y-4">
                <ProfileRow label="معرف الطالب" value={user.id?.split('-')[0] || "13579246"} icon={Hash} editable={false} />
                <ProfileRow label="اسم الطالب" value={user.name || "---"} icon={User} editable={true} />
                <ProfileRow label="البريد الإلكتروني" value={user.email || "---"} icon={Mail} editable={false} />
                <ProfileRow label="رقم الهاتف" value={user.phone || "---"} icon={Phone} editable={false} />
                <ProfileRow label="رقم هاتف ولي الأمر" value={user.parentPhone || "---"} icon={Phone} editable={true} />
                <ProfileRow label="الصف الدراسي" value={translateGrade(user.gradeLevel)} icon={GraduationCap} editable={true} />
                <ProfileRow label="التخصص" value="علمي علوم" icon={BookOpen} editable={true} />
                <ProfileRow label="المحافظة" value={user.governorate || "البحيرة"} icon={MapPin} editable={true} />
                <ProfileRow label="المنطقة" value="---" icon={MapPin} editable={true} />
                <ProfileRow label="كلمة المرور" value="************" icon={Lock} editable={false} isPassword />
            </div>
        </div>
    );
}

function ProfileRow({ label, value, icon: Icon, editable, isPassword }: any) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 sm:px-8 sm:py-6 bg-slate-50/80 hover:bg-slate-100 rounded-[1.25rem] transition-colors group">
            
            <div className="flex justify-end sm:justify-start order-1 sm:order-2 absolute left-8 sm:static sm:left-auto">
               {editable ? (
                   <button className="text-slate-300 hover:text-teal-600 transition-colors p-2 rounded-full hover:bg-slate-200/50">
                       <Edit2 size={20} fill="currentColor" className="opacity-50" />
                   </button>
               ) : isPassword ? (
                   <button className="text-slate-400 hover:text-teal-600 transition-colors p-2 rounded-full hover:bg-slate-200/50">
                       <Settings size={22} />
                   </button>
               ) : (
                   <div className="w-10"></div> // Spacer to keep alignment identical to the image
               )}
            </div>
            
            <div className="flex items-center gap-6 text-right order-2 sm:order-1 sm:ml-auto w-full sm:w-auto mt-2 sm:mt-0">
                <div className="flex flex-col w-full text-right">
                    <span className="text-xs text-slate-500 font-bold mb-1.5">{label}</span>
                    <span className="text-base font-bold text-slate-800">{value}</span>
                </div>
                <div className="w-11 h-11 flex items-center justify-center text-slate-500 bg-white/80 shadow-sm rounded-xl shrink-0 border border-slate-100">
                    <Icon size={20} />
                </div>
            </div>
            
        </div>
    );
}
