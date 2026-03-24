'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllUserComplaint, getAllComplaintBox } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Sparkles, TrendingUp, BarChart3, Activity } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';

const COLORS = ['#1E88E5', '#FF4C4C', '#A020F0', '#00C853', '#FFA000'];

export default function AdminCategoriesPage() {
    const strings = useTranslation();
    const [processedData, setProcessedData] = useState<any[]>([]);
    const [stats, setStats] = useState({ resolved: 0, total: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [complaints, boxes] = await Promise.all([
                    getAllUserComplaint(),
                    getAllComplaintBox()
                ]);

                const grouped = complaints.reduce((acc: any, curr: any) => {
                    const cat = curr.category;
                    if (!acc[cat]) acc[cat] = { total: 0, resolved: 0, rejected: 0 };
                    acc[cat].total += 1;
                    if (curr.status === 'resolved') acc[cat].resolved += 1;
                    if (curr.status === 'rejected') acc[cat].rejected += 1;
                    return acc;
                }, {});

                const formatted = boxes.map((box: any, index: number) => {
                    const counts = grouped[box.category] || { total: 0, resolved: 0, rejected: 0 };
                    return {
                        id: box._id,
                        name: box.category,
                        image: box.imageUrl,
                        total: counts.total,
                        resolved: counts.resolved,
                        rejected: counts.rejected,
                        pending: counts.total - counts.resolved - counts.rejected,
                        color: COLORS[index % COLORS.length]
                    };
                });

                setProcessedData(formatted);
                setStats({
                    resolved: complaints.filter((c: any) => c.status === 'resolved').length,
                    total: complaints.length
                });
            } catch (error) {
                toast.error('Failed to load categories');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) return (
        <Container size="lg" className="py-12 flex flex-col items-center justify-center min-h-[60vh] gap-6">
            <div className="relative size-24">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-ping" />
                <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin" />
            </div>
            <p className="text-sm font-black text-muted-foreground uppercase tracking-widest animate-pulse">Analyzing Village Data...</p>
        </Container>
    );

    const resolutionRate = stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0;

    return (
        <Container size="xl" className="py-12 space-y-12">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
                            <BarChart3 size={20} />
                        </div>
                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.24em] pt-1">Village Analytics</p>
                    </div>
                    <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.CREATED_COMPLAINT_BOXES}</h1>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 opacity-60">Manage and monitor community complaint categories</p>
                </div>
                <Link href="/admin/create">
                    <Button 
                        size="lg"
                        className="rounded-2xl px-8 h-14 bg-primary text-primary-foreground font-black uppercase tracking-widest shadow-xl shadow-primary/20 group hover:translate-y-[-2px] hover:shadow-2xl transition-all active:translate-y-[1px]"
                    >
                        <Plus size={18} className="mr-3 group-hover:rotate-90 transition-transform duration-300" />
                        {strings.CREATE}
                    </Button>
                </Link>
            </header>

            {/* Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <Card className="p-10 rounded-[3.5rem] shadow-2xl border-none relative overflow-hidden bg-gradient-to-br from-card to-muted/30">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <TrendingUp size={160} />
                        </div>
                        <div className="flex items-center gap-3 mb-8">
                             <TrendingUp size={16} className="text-primary" />
                             <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Resolution Overview</span>
                        </div>
                        <div className="relative w-full h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={processedData}
                                        innerRadius={90}
                                        outerRadius={130}
                                        paddingAngle={6}
                                        dataKey="total"
                                        stroke="none"
                                        animationDuration={1500}
                                    >
                                        {processedData.map((entry, index) => (
                                            <Cell 
                                                key={`cell-${index}`} 
                                                fill={entry.color} 
                                                className="hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ 
                                            borderRadius: '2rem', 
                                            border: 'none', 
                                            boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)', 
                                            background: 'hsl(var(--card))',
                                            padding: '1.5rem',
                                            fontWeight: '900',
                                            textTransform: 'uppercase',
                                            fontSize: '10px',
                                            letterSpacing: '0.1em'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-1">
                                <span className="text-5xl font-black text-foreground tracking-tighter leading-none">{stats.resolved}/{stats.total}</span>
                                <div className="flex items-center gap-2">
                                    <Activity size={12} className="text-primary" />
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{strings.RESOLVED}</span>
                                </div>
                                <div className="mt-2 px-4 py-1.5 bg-primary/10 rounded-full">
                                     <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{resolutionRate}% Rate</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {/* List Section */}
                <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                    {processedData.map((item, i) => (
                        <Link key={item.id} href={`/admin/categories/${item.id}`}>
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="group"
                            >
                                <Card className="p-8 rounded-[2.5rem] shadow-xl border-border bg-card/40 hover:bg-card hover:shadow-2xl hover:border-primary/20 transition-all cursor-pointer relative overflow-hidden">
                                     <div 
                                        className="absolute top-0 right-0 w-1.5 h-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <div className="flex items-center gap-6">
                                        <div className="relative size-20 rounded-2xl overflow-hidden bg-muted flex items-center justify-center group-hover:scale-105 transition-transform shadow-inner">
                                            {item.image ? (
                                                <Image src={item.image} alt={item.name} fill className="object-cover" />
                                            ) : (
                                                <Image 
                                                    src="/images/Img/transparent_logo.png" 
                                                    alt="Village Voice"
                                                    width={40}
                                                    height={40}
                                                    className="opacity-20"
                                                />
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <h3 className="font-black text-foreground text-xl tracking-tight leading-none group-hover:text-primary transition-colors">{item.name}</h3>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1.5 px-3 py-1 bg-muted/50 rounded-lg">
                                                    <BarChart3 size={10} className="text-muted-foreground" />
                                                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                                                        {item.total} {strings.COMPLAINTS}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/5 rounded-lg border border-primary/5">
                                                    <Sparkles size={10} className="text-primary" />
                                                    <span className="text-[9px] font-black text-primary uppercase tracking-widest">
                                                        {item.pending} {strings.LEFT_TO_SOLVE}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-1">
                                            <div className="px-4 py-2 bg-muted/30 rounded-2xl border border-border/50 group-hover:border-primary/20 transition-all">
                                                <p className="text-2xl font-black text-foreground leading-none">{item.resolved}</p>
                                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1 opacity-60">{strings.SOLVED}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="w-full h-2 bg-muted rounded-full mt-6 overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(item.resolved / (item.total || 1)) * 100}%` }}
                                            transition={{ duration: 1, delay: 0.5 }}
                                            className="h-full rounded-full"
                                            style={{ backgroundColor: item.color }}
                                        />
                                    </div>
                                </Card>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            </div>
        </Container>
    );
}
