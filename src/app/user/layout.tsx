'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, FileText, Calendar, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSelector } from '@/hooks/useRedux';
import { useRouter } from 'next/navigation';

const navigationItems = [
    { name: 'Home', icon: Home, href: '/user/dashboard' },
    { name: 'Complaints', icon: FileText, href: '/user/complaints' },
    { name: 'Search', icon: Search, href: '/user/search' },
    { name: 'Events', icon: Calendar, href: '/user/events' },
    { name: 'Settings', icon: Settings, href: '/user/settings' },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const strings = useTranslation();
    const userData = useAppSelector(state => state.auth.userData);

    React.useEffect(() => {
        if (!userData) {
            router.replace('/login');
        }
    }, [userData, router]);

    if (!userData) return null;

    return (
        <div className="min-h-screen bg-background text-foreground pb-24 lg:pb-0 lg:pl-64 transition-colors">
            {/* Desktop Sidebar */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-surface shadow-xl hidden lg:flex flex-col p-6 z-50 border-r border-border">
                <div className="flex items-center gap-3 mb-12">
                    <div className="size-10 bg-blue-50 rounded-xl p-2 relative">
                         <img src="/images/Img/transparent_logo.png" alt="Logo" className="object-contain" />
                    </div>
                    <h1 className="text-2xl font-black text-[#1E88E5]">VCB</h1>
                </div>

                <nav className="flex-1 space-y-2">
                    {navigationItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link 
                                key={item.name} 
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all font-bold",
                                    isActive ? "bg-[#1E88E5] text-white shadow-lg" : "text-gray-500 hover:bg-gray-50 hover:text-[#1E88E5]"
                                )}
                            >
                                <item.icon size={22} />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-lg bg-[#2A2A35]/90 backdrop-blur-md h-16 rounded-2xl flex items-center justify-around px-2 shadow-2xl border border-white/10 lg:hidden z-50">
                {navigationItems.map((item) => {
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
                                    color: isActive ? "#FFFFFF" : "#A2A2B5"
                                }}
                                className="flex flex-col items-center"
                            >
                                <item.icon size={isActive ? 24 : 22} />
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeTabIndicator"
                                        className="h-1 w-8 bg-white rounded-full mt-1"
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
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
}
