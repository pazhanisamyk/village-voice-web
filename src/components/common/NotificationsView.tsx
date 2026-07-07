'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, ChevronRight, Inbox, RefreshCw, Calendar, FileText, Landmark, Vote } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function NotificationsView({ isAdmin }: { isAdmin?: boolean }) {
    const strings = useTranslation();
    const router = useRouter();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);

    const primaryColor = isAdmin ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-[#1E88E5] hover:bg-[#1565C0] text-white';
    const primaryText = isAdmin ? 'text-red-500' : 'text-[#1E88E5]';
    const primaryBg = isAdmin ? 'bg-red-50 text-red-500 border-red-100' : 'bg-blue-50 text-[#1E88E5] border-blue-100';
    const primaryBorder = isAdmin ? 'hover:ring-red-500/20' : 'hover:ring-[#1E88E5]/20';
    const rolePrefix = isAdmin ? 'admin' : 'user';

    const fetchNotificationsData = async () => {
        try {
            const res = await getNotifications();
            if (res.success) {
                setNotifications(res.data);
            }
        } catch (error) {
            toast.error('Failed to load notifications');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotificationsData();
    }, []);

    const handleMarkAllRead = async () => {
        if (notifications.filter(n => !n.isRead).length === 0) return;
        setIsActionLoading(true);
        try {
            const res = await markAllNotificationsRead();
            if (res.success) {
                toast.success('All notifications marked as read');
                setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            }
        } catch (error) {
            toast.error('Failed to mark all as read');
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleNotificationClick = async (notification: any) => {
        // Mark as read in background if unread
        if (!notification.isRead) {
            try {
                await markNotificationRead(notification._id);
                setNotifications(notifications.map(n => 
                    n._id === notification._id ? { ...n, isRead: true } : n
                ));
            } catch (error) {
                console.error("Failed to mark notification as read:", error);
            }
        }

        // Navigate based on type
        if (notification.type === 'complaint' && notification.referenceId) {
            router.push(`/${rolePrefix}/complaint/${notification.referenceId}`);
        } else if (notification.type === 'event') {
            router.push(`/${rolePrefix}/events`);
        } else if (notification.type === 'scheme') {
            router.push(`/${rolePrefix}/schemes`);
        } else if (notification.type === 'poll') {
            router.push(`/${rolePrefix}/polls`);
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="space-y-12 pb-24">
            {/* Header controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative">
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        <Bell className={cn("size-10", primaryText)} strokeWidth={2.5} />
                        {strings.NOTIFICATIONS || 'Notifications'}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs ml-14">
                        Stay updated on complaints and community events
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                            setIsLoading(true);
                            fetchNotificationsData();
                        }}
                        disabled={isLoading}
                        className="rounded-xl h-12 w-12 border-2 text-muted-foreground hover:text-foreground shrink-0 shadow-sm"
                    >
                        <RefreshCw className={cn("size-5", isLoading && "animate-spin")} />
                    </Button>
                    
                    {unreadCount > 0 && (
                        <Button
                            onClick={handleMarkAllRead}
                            disabled={isActionLoading}
                            className={cn(
                                "rounded-2xl h-12 px-6 font-black uppercase tracking-widest text-[10px] shadow-lg flex items-center gap-2 transition-all duration-300",
                                primaryColor
                            )}
                        >
                            <Check size={16} />
                            Mark all as read
                        </Button>
                    )}
                </div>
            </div>

            {/* Notifications Container */}
            <Card className="border-none shadow-2xl shadow-primary/5 rounded-[3rem] bg-card overflow-hidden">
                <CardContent className="p-6 md:p-10 space-y-6 min-h-[450px]">
                    <AnimatePresence mode="popLayout">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-[350px] space-y-4">
                                <div className={cn("h-10 w-10 border-4 border-t-transparent rounded-full animate-spin", isAdmin ? "border-red-500" : "border-[#1E88E5]")} />
                                <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] animate-pulse">Syncing notifications...</p>
                            </div>
                        ) : notifications.length === 0 ? (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center h-[350px] text-center space-y-4"
                            >
                                <div className="size-24 bg-muted rounded-[2rem] flex items-center justify-center text-muted-foreground/20 rotate-12 mb-2">
                                    <Inbox size={64} strokeWidth={1} />
                                </div>
                                <h3 className="text-xl font-black text-foreground/50 italic uppercase tracking-tighter">All Caught Up</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">No notifications found.</p>
                            </motion.div>
                        ) : (
                            <div className="space-y-4">
                                {notifications.map((notification, index) => {
                                    const Icon = notification.type === 'event' 
                                        ? Calendar 
                                        : notification.type === 'scheme' 
                                            ? Landmark 
                                            : notification.type === 'poll'
                                                ? Vote
                                                : FileText;
                                    return (
                                        <motion.div 
                                            key={notification._id}
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -15 }}
                                            transition={{ delay: index * 0.05 }}
                                            onClick={() => handleNotificationClick(notification)}
                                            className={cn(
                                                "group relative p-6 md:p-8 rounded-[2.5rem] transition-all duration-300 flex items-center gap-6 cursor-pointer border border-border/50 hover:bg-muted/10 shadow-sm",
                                                !notification.isRead 
                                                    ? "bg-card font-semibold ring-1 ring-border/80" 
                                                    : "bg-muted/20 opacity-75",
                                                primaryBorder
                                            )}
                                        >
                                            {/* Visual Left indicator */}
                                            <div className={cn(
                                                "absolute left-0 top-0 bottom-0 w-1.5 rounded-l-[2.5rem] transition-colors",
                                                !notification.isRead 
                                                    ? (isAdmin ? "bg-red-500" : "bg-[#1E88E5]") 
                                                    : "bg-transparent"
                                            )} />

                                            {/* Left Icon */}
                                            <div className={cn(
                                                "size-12 flex items-center justify-center rounded-2xl shrink-0 border shadow-sm",
                                                !notification.isRead 
                                                    ? primaryBg
                                                    : "bg-muted text-muted-foreground border-border/40"
                                            )}>
                                                <Icon size={20} />
                                            </div>

                                            {/* Text Content */}
                                            <div className="flex-1 min-w-0 space-y-1">
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className={cn(
                                                        "text-base uppercase tracking-tight line-clamp-1",
                                                        !notification.isRead ? "font-black text-foreground" : "font-bold text-muted-foreground"
                                                    )}>
                                                        {notification.title}
                                                    </span>
                                                    {!notification.isRead && (
                                                        <span className={cn("size-2 rounded-full shrink-0 animate-pulse", isAdmin ? "bg-red-500" : "bg-[#1E88E5]")} />
                                                    )}
                                                </div>
                                                <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                                                    {notification.body}
                                                </p>
                                                <span className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest block pt-1">
                                                    {new Date(notification.createdAt).toLocaleDateString(undefined, { 
                                                        month: 'short', 
                                                        day: 'numeric', 
                                                        hour: '2-digit', 
                                                        minute: '2-digit' 
                                                    })}
                                                </span>
                                            </div>

                                            {/* Action icon */}
                                            {notification.referenceId && (
                                                <div className={cn(
                                                    "size-10 bg-muted rounded-2xl group-hover:bg-primary group-hover:text-primary-foreground transition-all flex items-center justify-center text-muted-foreground shrink-0 shadow-sm opacity-0 group-hover:opacity-100",
                                                    isAdmin ? "group-hover:bg-red-500" : "group-hover:bg-[#1E88E5]"
                                                )}>
                                                    <ChevronRight size={18} />
                                                </div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </AnimatePresence>
                </CardContent>
            </Card>
        </div>
    );
}
