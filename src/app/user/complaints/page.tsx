'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ArrowRight, Clock, CheckCircle, XCircle, Sparkles, Filter, Search, Calendar, ChevronRight } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getUserComplaints } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function UserComplaintsPage() {
    const strings = useTranslation();
    const [complaints, setComplaints] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const res = await getUserComplaints();
                setComplaints(res);
            } catch (error) {
                toast.error('Failed to load your complaints');
            } finally {
                setIsLoading(false);
            }
        };
        fetchComplaints();
    }, []);

    const statusConfig: any = {
        unresolved: { icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
        inprogress: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
        resolved: { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
        rejected: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/20' },
    };

    if (isLoading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
            <div className="size-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-muted-foreground font-black animate-pulse uppercase tracking-widest text-[10px]">Syncing your voice...</p>
        </div>
    );

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
             {/* Header */}
             <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative group">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-primary rounded-full hidden md:block" />
                <div className="space-y-1">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                         <div className="p-3 bg-primary/10 rounded-2xl">
                             <FileText className="text-primary size-8" strokeWidth={2.5} />
                         </div>
                         {strings.MY} <span className="text-primary italic">{strings.COMPLAINTS}</span>
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px] ml-1">
                        Track the status and progress of your community voice
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="h-12 px-6 rounded-2xl border-2 font-black uppercase tracking-widest text-[9px] bg-card shadow-sm">
                        {complaints.length} TOTAL VOICES
                    </Badge>
                </div>
            </header>

            <div className="relative">
                <AnimatePresence mode="popLayout">
                    {complaints.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-32 bg-card rounded-[4rem] border-2 border-dashed border-border flex flex-col items-center justify-center space-y-6 shadow-2xl shadow-primary/5"
                        >
                            <div className="size-24 bg-muted rounded-[2rem] flex items-center justify-center text-muted-foreground/20 rotate-12 mb-2 shadow-inner">
                                <Search size={64} strokeWidth={1} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter italic">Silence in the folder</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">You haven't voiced any complaints yet.</p>
                            </div>
                            <Link href="/user/dashboard">
                                <Button size="lg" className="rounded-2xl px-10 uppercase tracking-widest font-black text-xs shadow-xl shadow-primary/20">
                                    Voice your opinion
                                    <Sparkles className="ml-2 size-4" />
                                </Button>
                            </Link>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {complaints.map((item, index) => {
                                const style = statusConfig[item.status] || statusConfig.unresolved;
                                const StatusIcon = style.icon;
                                return (
                                    <Link 
                                        key={item._id}
                                        href={`/user/complaint/${item._id}`}
                                    >
                                        <motion.div 
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            whileHover={{ y: -8 }}
                                            className="group"
                                        >
                                            <Card className="bg-card rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 border-none transition-all duration-300 overflow-hidden h-full group-hover:ring-1 group-hover:ring-primary/20">
                                                <CardContent className="p-8 space-y-6">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="relative size-24 rounded-3xl overflow-hidden bg-muted p-1 group-hover:scale-105 transition-transform duration-500 shadow-inner">
                                                            {item.imageUrl ? (
                                                                <Image src={item.imageUrl} alt={item.title} fill className="object-cover rounded-2xl p-1" />
                                                            ) : (
                                                                <div className="absolute inset-0 flex items-center justify-center opacity-10 group-hover:opacity-20 transition-opacity">
                                                                    <Image src="/images/Img/transparent_logo.png" alt="Logo" width={50} height={50} className="object-contain" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex flex-col items-end gap-2">
                                                            <div className={cn(
                                                                "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border shadow-sm",
                                                                style.bg, style.color, style.border
                                                            )}>
                                                                {item.status || 'UNRESOLVED'}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 px-3 py-1 bg-muted/50 rounded-lg">
                                                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                                                    #{item.complaintId || item._id.slice(-6).toUpperCase()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <h3 className="text-xl font-black text-foreground tracking-tight uppercase leading-none line-clamp-2 group-hover:text-primary transition-colors">
                                                            {item.title}
                                                        </h3>
                                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{item.category}</p>
                                                    </div>

                                                    <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-4">
                                                        <div className="flex items-center gap-4 text-muted-foreground">
                                                            <div className="flex items-center gap-1.5">
                                                                <Calendar className="size-3 text-primary opacity-60" />
                                                                <span className="text-[9px] font-black uppercase tracking-widest">{new Date(item.createdAt).toLocaleDateString()}</span>
                                                            </div>
                                                        </div>
                                                        <div className="size-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-sm group-hover:shadow-lg group-hover:shadow-primary/20 group-hover:rotate-12">
                                                            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </Container>
    );
}
