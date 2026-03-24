'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, LogOut, ChevronRight, Edit3, Camera, Settings, Bell, Sparkles, Fingerprint, Lock, Mail, Languages, HelpCircle, Shield, AlertTriangle, Moon, Sun, User, Phone } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { setAuthUserData, logout as logoutAction } from '@/store/slices/authSlice';
import { setLanguage } from '@/store/slices/languageSlice';
import { logout as logoutApi, changeTheme, changeLanguage, reportProblem, viewProfile, updateProfileImage } from '@/lib/api';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { cn, updateStoredUser } from '@/lib/utils';
import ConfirmationModal from './ConfirmationModal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function SettingsView() {
    const strings = useTranslation();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const userData = useAppSelector(state => state.auth.userData);
    const { theme, setTheme } = useTheme();
    const [isLoading, setIsLoading] = useState(false);
    const [isImageUploading, setIsImageUploading] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const res = await viewProfile();
                const user = res?.data || res;
                dispatch(setAuthUserData(user));
                updateStoredUser(user);
            } catch (error) {
                // Not logged in or error
            }
        };
        fetchProfileData();
    }, [dispatch]);

    const handleThemeToggle = async () => {
        const nextTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(nextTheme);
        try {
            await changeTheme({ theme: nextTheme });
            const updatedUser = { ...userData, theme: nextTheme };
            dispatch(setAuthUserData(updatedUser));
            updateStoredUser(updatedUser);
        } catch (error) {
            // Silently fail or toast
        }
    };

    const handleLanguageToggle = async () => {
        const nextLang = userData?.language === 'en' ? 'ta' : 'en';
        try {
            await changeLanguage({ isLangEnabled: nextLang });
            dispatch(setLanguage(nextLang));
            const updatedUser = { ...userData, language: nextLang };
            dispatch(setAuthUserData(updatedUser));
            updateStoredUser(updatedUser);
            toast.success('Language changed');
        } catch (error) {
            toast.error('Failed to change language');
        }
    };

    const handleLogout = async () => {
        setIsLoading(true);
        try {
            await logoutApi();
            dispatch(logoutAction());
            router.push('/');
        } catch (error) {
            toast.error('Logout failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleReport = async () => {
        try {
            const res = await reportProblem();
            const msg = userData?.role === 'admin' ? res?.data?.admin : res?.data?.user;
            toast.info(msg || 'Report problem details sent');
        } catch (error) {
            toast.error('Failed to report');
        }
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profileImage', file);

        setIsImageUploading(true);
        try {
            const res = await updateProfileImage(formData);
            const user = res?.data || res;
            dispatch(setAuthUserData(user));
            updateStoredUser(user);
            toast.success('Profile image updated');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to update image');
        } finally {
            setIsImageUploading(false);
        }
    };

    const menuItems = [
        {
            group: strings.GENERAL,
            items: [
                { id: 'password', icon: Lock, label: strings.CHANGE_PASSWORD, href: '/settings/change-password', color: 'primary' },
                { id: 'email', icon: Mail, label: strings.CHANGE_EMAIL, href: '/settings/change-email', color: 'orange' },
                { 
                    id: 'theme', 
                    icon: theme === 'dark' ? Sun : Moon, 
                    label: strings.DARK_MODE, 
                    action: handleThemeToggle,
                    toggle: true,
                    value: theme === 'dark',
                    color: 'purple'
                },
                { 
                    id: 'lang', 
                    icon: Languages, 
                    label: strings.LANGUAGE, 
                    action: handleLanguageToggle,
                    toggle: true,
                    value: userData?.language === 'ta',
                    sublabel: userData?.language === 'en' ? 'English' : 'Tamil',
                    color: 'emerald'
                },
            ]
        },
        {
            group: strings.HELP_AND_LEGAL,
            items: [
                { id: 'help', icon: HelpCircle, label: strings.HELP, href: '/settings/help', color: 'blue' },
                { id: 'policies', icon: Shield, label: strings.POLICIES, href: '/settings/policies', color: 'slate' },
                { id: 'report', icon: AlertTriangle, label: strings.REPORT_PROBLEM, action: handleReport, color: 'destructive' },
            ]
        }
    ];

    return (
        <Container size="lg" className="py-12 space-y-12 pb-20">
            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageChange}
            />

            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
                <div className="space-y-1">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4 py-2">
                         <div className="p-3 bg-primary/10 rounded-2xl">
                             <Settings className="text-primary size-8 animate-spin-slow" />
                         </div>
                         ACCOUNT <span className="text-primary italic">PREFERENCES</span>
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px] ml-1">
                        Tailor your experience within the community
                    </p>
                </div>
            </header>

            {/* Profile Premium Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/5 via-transparent to-primary/10 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none p-12 flex flex-col items-center text-center relative overflow-hidden group">
                     {/* Decorative Elements */}
                     <div className="absolute top-0 right-0 p-10 z-20">
                         <Button 
                            onClick={() => router.push('/settings/edit')}
                            className="size-16 bg-primary text-white rounded-[1.5rem] shadow-2xl shadow-primary/30 hover:shadow-primary/50 hover:translate-y-[-2px] transition-all group/edit active:translate-y-[1px]"
                        >
                            <Edit3 size={28} className="group-hover/edit:rotate-12 transition-transform" />
                        </Button>
                    </div>

                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="relative size-44 rounded-[3.5rem] p-2 bg-gradient-to-tr from-primary to-primary/40 shadow-2xl shadow-primary/20 flex items-center justify-center group-hover:rotate-3 transition-transform duration-500 cursor-pointer"
                    >
                        <div className="relative size-full rounded-[3.2rem] overflow-hidden bg-card border-[3px] border-white/50">
                            {userData?.profileImage ? (
                                <Image src={userData.profileImage} alt={userData.username} fill className="object-cover" />
                            ) : (
                                <div className="size-full flex flex-col items-center justify-center bg-muted/30">
                                    <User size={70} className={cn("text-muted-foreground/30", isImageUploading && "animate-pulse")} />
                                </div>
                            )}
                            <div className={cn(
                                "absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center",
                                isImageUploading && "opacity-100 bg-black/60"
                            )}>
                                {isImageUploading ? (
                                    <div className="size-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Camera className="text-white size-8" />
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 space-y-4">
                        <div className="flex flex-col items-center gap-2">
                             <h2 className="text-4xl font-black text-foreground uppercase tracking-tight leading-none">{userData?.username}</h2>
                             <Badge variant="secondary" className="font-black uppercase tracking-[0.2em] text-[9px] px-3 py-1 bg-primary/5 text-primary border-primary/10">
                                 {userData?.role || 'Citizen'}
                             </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div className="flex items-center gap-4 bg-muted/40 px-6 py-4 rounded-2xl border border-border/50">
                                <div className="size-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                                    <Mail size={18} />
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Email</p>
                                    <p className="font-bold text-foreground overflow-hidden text-ellipsis">{userData?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 bg-muted/40 px-6 py-4 rounded-2xl border border-border/50">
                                <div className="size-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                    <Phone size={18} />
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Phone</p>
                                    <p className="font-bold text-foreground">+91 {userData?.phoneNumber}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Menu Sections Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {menuItems.map((group, groupIdx) => (
                    <motion.div 
                        key={groupIdx}
                        initial={{ opacity: 0, x: groupIdx === 0 ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <h3 className="px-6 text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-3">
                             {groupIdx === 0 ? <Fingerprint size={14} className="text-primary" /> : <Shield size={14} className="text-primary" />}
                             {group.group}
                        </h3>
                        <Card className="rounded-[3rem] shadow-xl border-none bg-card overflow-hidden">
                            <div className="divide-y divide-border/50">
                                {group.items.map((item: any, i) => (
                                    <div 
                                        key={i}
                                        onClick={() => item.action ? item.action() : item.href && router.push(item.href)}
                                        className="flex items-center justify-between p-7 hover:bg-muted/30 transition-all cursor-pointer group/item relative overflow-hidden"
                                    >
                                        <div className="flex items-center gap-6 relative z-10">
                                            <div className={cn(
                                                "size-14 rounded-2xl flex items-center justify-center transition-all shadow-sm ring-1 ring-inset",
                                                item.color === 'primary' ? "bg-primary/10 text-primary ring-primary/20 group-hover/item:bg-primary group-hover/item:text-primary-foreground" :
                                                item.color === 'orange' ? "bg-orange-500/10 text-orange-500 ring-orange-500/20 group-hover/item:bg-orange-500 group-hover/item:text-white" :
                                                item.color === 'purple' ? "bg-purple-500/10 text-purple-500 ring-purple-500/20 group-hover/item:bg-purple-500 group-hover/item:text-white" :
                                                item.color === 'emerald' ? "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20 group-hover/item:bg-emerald-500 group-hover/item:text-white" :
                                                item.color === 'blue' ? "bg-blue-500/10 text-blue-500 ring-blue-500/20 group-hover/item:bg-blue-500 group-hover/item:text-white" :
                                                item.color === 'slate' ? "bg-slate-500/10 text-slate-500 ring-slate-500/20 group-hover/item:bg-slate-500 group-hover/item:text-white" :
                                                "bg-destructive/10 text-destructive ring-destructive/20 group-hover/item:bg-destructive group-hover/item:text-destructive-foreground"
                                            )}>
                                                <item.icon size={22} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <p className="font-black text-foreground text-lg uppercase tracking-tight leading-none">{item.label}</p>
                                                {item.sublabel && <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-2">{item.sublabel}</p>}
                                            </div>
                                        </div>
                                        
                                        {item.toggle ? (
                                            <div className={cn(
                                                "w-16 h-9 rounded-full p-1.5 transition-all duration-300 relative",
                                                item.value ? "bg-primary shadow-lg shadow-primary/20" : "bg-muted border border-border"
                                            )}>
                                                <motion.div 
                                                    animate={{ x: item.value ? 28 : 0 }}
                                                    className="size-6 bg-white rounded-full shadow-md"
                                                />
                                            </div>
                                        ) : (
                                            <ChevronRight size={22} className="text-muted-foreground/30 group-hover/item:text-primary group-hover/item:translate-x-1 transition-all" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Logout Premium Button */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-8 px-4"
            >
                <div className="absolute -inset-2 bg-destructive/5 rounded-[4rem] blur-2xl pointer-events-none" />
                <button 
                    onClick={() => setShowLogoutModal(true)}
                    disabled={isLoading}
                    className="w-full bg-destructive/5 hover:bg-destructive/10 text-destructive p-8 rounded-[3.5rem] flex items-center justify-center gap-6 group transition-all relative border-2 border-dashed border-destructive/20 overflow-hidden"
                >
                    <div className="size-16 rounded-[1.5rem] bg-destructive text-destructive-foreground flex items-center justify-center shadow-2xl shadow-destructive/30 group-hover:scale-110 transition-transform group-hover:rotate-12">
                        <LogOut size={28} />
                    </div>
                    <div className="flex flex-col items-start">
                         <span className="text-3xl font-black uppercase tracking-tighter leading-none">{strings.LOGOUT}</span>
                         <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mt-1">End current session</span>
                    </div>
                </button>
            </motion.div>

            <ConfirmationModal 
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
                title={strings.LOGOUT}
                message={strings.LOGOUT_MSG}
                confirmText={strings.LOGOUT}
                cancelText={strings.CANCEL}
                type="danger"
            />
        </Container>
    );
}
