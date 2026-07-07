'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Box, PlusCircle, Calendar, Settings, Bell, Landmark, Vote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/hooks/useRedux';
import { useRouter } from 'next/navigation';
import { getUnreadCount } from '@/lib/api';

const adminNavigationItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
    { name: 'Categories', icon: Box, href: '/admin/categories' },
    { name: 'Create', icon: PlusCircle, href: '/admin/create' },
    { name: 'Events', icon: Calendar, href: '/admin/events' },
    { name: 'Schemes', icon: Landmark, href: '/admin/schemes' },
    { name: 'Polls', icon: Vote, href: '/admin/polls' },
    { name: 'Notifications', icon: Bell, href: '/admin/notifications', isNotification: true },
    { name: 'Settings', icon: Settings, href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const userData = useAppSelector(state => state.auth.userData);
    const [unreadCount, setUnreadCount] = React.useState(0);

    React.useEffect(() => {
        const fetchUnread = async () => {
            try {
                const res = await getUnreadCount();
                setUnreadCount(res.count);
            } catch (err) {
                console.error("Failed to load unread count", err);
            }
        };

        if (userData && userData.role === 'admin') {
            fetchUnread();
            const interval = setInterval(fetchUnread, 10000);
            return () => clearInterval(interval);
        }
    }, [userData, pathname]);

    React.useEffect(() => {
        const localData = typeof window !== 'undefined' ? localStorage.getItem('userData') : null;
        if (!userData && !localData) {
            router.replace('/login');
        } else if (userData && userData.role !== 'admin') {
            router.replace('/user/dashboard');
        }
    }, [userData, router]);

    if (!userData || userData.role !== 'admin') return null;

    return (
        <div className="min-h-screen bg-background text-foreground pb-24 lg:pb-0 lg:pl-64 transition-colors">
            {/* Desktop Sidebar */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-surface shadow-xl hidden lg:flex flex-col p-6 z-50 border-r border-border">
                <div className="flex items-center gap-3 mb-12">
                    <div className="size-10 bg-red-50 rounded-xl p-2 relative flex items-center justify-center">
                         <img src="/images/Img/transparent_logo.png" alt="Logo" className="object-contain" />
                         <div className="absolute top-0 right-0 size-3 bg-red-500 rounded-full border-2 border-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-gray-800 leading-none">VCB</h1>
                        <span className="text-[10px] font-black text-red-500 tracking-widest uppercase">Admin Panel</span>
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {adminNavigationItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link 
                                key={item.name} 
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all font-bold",
                                    isActive ? "bg-red-500 text-white shadow-lg" : "text-gray-500 hover:bg-red-50 hover:text-red-500"
                                )}
                            >
                                <div className="relative">
                                    <item.icon size={22} />
                                    {item.isNotification && unreadCount > 0 && (
                                        <span className="absolute -top-1.5 -right-1.5 size-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-black border-2 border-white animate-pulse">
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-lg bg-[#111111]/95 backdrop-blur-md h-16 rounded-2xl flex items-center justify-around px-2 shadow-2xl z-50 lg:hidden">
                {adminNavigationItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link 
                            key={item.name} 
                            href={item.href}
                            className="relative flex flex-col items-center justify-center flex-1 h-full"
                        >
                            <motion.div
                                animate={{ 
                                    scale: isActive ? 1.2 : 1,
                                    color: isActive ? "#FF4C4C" : "#666680"
                                }}
                                className="relative flex flex-col items-center"
                            >
                                <div className="relative">
                                    <item.icon size={isActive ? 24 : 22} />
                                    {item.isNotification && unreadCount > 0 && (
                                        <span className="absolute -top-1.5 -right-1.5 size-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-black border-2 border-white animate-pulse">
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>
                                {isActive && (
                                    <motion.div 
                                        layoutId="adminTabIndicator"
                                        className="h-1 w-8 bg-red-500 rounded-full mt-1"
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                            </motion.div>
                        </Link>
                    );
                })}
            </nav>

            {/* Main Content */}
            <main className="p-6">
                 <AnimatePresence mode="wait">
                    <motion.div
                        key={pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
}
