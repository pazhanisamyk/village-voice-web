'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllUserComplaint, getAllComplaintBox } from '@/lib/api';
import { toast } from 'sonner';
import { 
    AlertCircle, CheckCircle, Clock, Trash2, 
    TrendingUp, Shield, BarChart3, Filter, Box, ArrowRight, Activity, Calendar, User, Search
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Container } from '@/components/ui/Container';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', '#A020F0', '#00C853', '#FFA000'];

const StatCard = ({ label, value, icon: Icon, color, delay }: { label: string, value: number, icon: any, color: string, delay: number }) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
    >
        <Card className="group hover:shadow-2xl transition-all duration-300 border-none bg-card shadow-sm hover:scale-[1.02]">
            <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{label}</p>
                    <h3 className="text-3xl font-black text-foreground">{value}</h3>
                </div>
                <div className={cn(
                    "size-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-12",
                    color === 'primary' ? "bg-primary/10 text-primary shadow-primary/5" :
                    color === 'destructive' ? "bg-destructive/10 text-destructive shadow-destructive/5" :
                    color === 'success' ? "bg-emerald-500/10 text-emerald-500 shadow-emerald-500/5" : "bg-orange-500/10 text-orange-500 shadow-orange-500/5"
                )}>
                    <Icon size={24} strokeWidth={2.5} />
                </div>
            </CardContent>
        </Card>
    </motion.div>
);

export default function AdminDashboard() {
    const strings = useTranslation();
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [complaints, setComplaints] = useState<any[]>([]);
    const [boxes, setBoxes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [complaintsRes, boxesRes] = await Promise.all([
                    getAllUserComplaint(),
                    getAllComplaintBox()
                ]);
                setComplaints(complaintsRes);
                setBoxes(boxesRes);
            } catch (error) {
                toast.error('Failed to load portal data');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const stats = {
        total: complaints.length,
        resolved: complaints.filter(c => c.status === 'resolved').length,
        unresolved: complaints.filter(c => (c.status === 'unresolved' || !c.status)).length,
        boxes: boxes.length
    };

    const filteredComplaints = selectedStatus === 'all' 
        ? complaints 
        : complaints.filter(c => c.status === selectedStatus);

    const chartData = boxes.map((box, i) => ({
        name: box.category,
        total: complaints.filter(c => c.category === box.category).length,
        color: COLORS[i % COLORS.length]
    })).filter(d => d.total > 0);

    const statusTabs = [
        { id: 'all', label: strings.ALL },
        { id: 'unresolved', label: strings.UNRESOLVED },
        { id: 'resolved', label: strings.RESOLVED },
        { id: 'inprogress', label: strings.INPROGRESS },
        { id: 'rejected', label: strings.REJECTED },
    ];

    if (isLoading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
            <div className="size-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-muted-foreground font-bold animate-pulse uppercase tracking-widest text-xs">Initializing Portal...</p>
        </div>
    );

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative">
                 <div className="absolute -left-12 top-0 bottom-0 w-1 bg-primary rounded-full hidden md:block" />
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        ADMIN <span className="text-primary italic">PORTAL</span>
                    </h1>
                    <p className="text-muted-foreground font-medium flex items-center gap-2">
                        <Activity size={16} className="text-primary" />
                        Overseeing the community voice through clean data
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/admin/events">
                        <Button variant="outline" className="rounded-full h-12 px-6 border-2 font-black uppercase tracking-widest text-[10px]">
                            <Calendar className="mr-2 size-4" />
                            {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                        </Button>
                    </Link>
                    <Link href="/admin/settings">
                        <div className="size-12 rounded-full overflow-hidden border-2 border-primary/20 p-1 shadow-xl cursor-pointer hover:border-primary transition-colors">
                            <div className="w-full h-full rounded-full bg-primary/10 flex items-center justify-center">
                                <User size={20} className="text-primary" />
                            </div>
                        </div>
                    </Link>
                </div>
            </header>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label={strings.COMPLAINT_BOX} value={stats.boxes} icon={Box} color="primary" delay={0.1} />
                <StatCard label={strings.COMPLAINTS} value={stats.total} icon={BarChart3} color="destructive" delay={0.2} />
                <StatCard label={strings.RESOLVED} value={stats.resolved} icon={CheckCircle} color="success" delay={0.3} />
                <StatCard label={strings.UNRESOLVED} value={stats.unresolved} icon={AlertCircle} color="orange" delay={0.4} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Analytics Segment */}
                <div className="lg:col-span-4 space-y-6">
                    <Card className="border-none shadow-2xl shadow-primary/5 rounded-[3rem] bg-card overflow-hidden h-full">
                        <CardHeader className="text-center pb-2 pt-10">
                            <div className="mx-auto w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center mb-4">
                                <TrendingUp className="text-primary size-6" />
                            </div>
                            <CardTitle className="text-2xl font-black tracking-tight leading-none uppercase">Distribution</CardTitle>
                            <CardDescription className="text-[10px] font-black text-primary uppercase tracking-widest mt-2">{strings.COMPLAINT_BOX}</CardDescription>
                        </CardHeader>
                        <CardContent className="pb-10">
                            <div className="relative w-full h-[320px] flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie 
                                            data={chartData} 
                                            innerRadius={85} 
                                            outerRadius={120} 
                                            paddingAngle={8} 
                                            dataKey="total"
                                            stroke="none"
                                        >
                                            {chartData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ 
                                                borderRadius: '1.25rem', 
                                                border: 'none', 
                                                boxShadow: '0 20px 40px -10px rgb(0 0 0 / 0.1)', 
                                                padding: '0.75rem',
                                                backgroundColor: 'hsl(var(--card))',
                                                color: 'hsl(var(--foreground))'
                                            }}
                                            itemStyle={{ fontWeight: '900', fontSize: '11px', textTransform: 'uppercase' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-5xl font-black text-foreground leading-none">{stats.total}</span>
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-2 px-4 py-1 bg-muted rounded-full">VOX POPULI</span>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mt-6">
                                {chartData.slice(0, 4).map((item, i) => (
                                    <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-muted/30">
                                        <div className="size-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                        <span className="text-[10px] font-black uppercase tracking-tight line-clamp-1">{item.name}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Queue / Complaint List */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-2">
                        <div className="flex items-center gap-4">
                            <div className="size-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                                <Activity className="text-primary size-5" />
                            </div>
                            <div>
                                <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] leading-none mb-1">Live Queue</h3>
                                <p className="text-lg font-black text-foreground uppercase tracking-tighter">Recent Activities</p>
                            </div>
                        </div>

                        <div className="flex p-1.5 bg-card border-2 border-border/50 rounded-2xl shadow-sm overflow-x-auto no-scrollbar max-w-full">
                            {statusTabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setSelectedStatus(tab.id)}
                                    className={cn(
                                        "px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                        selectedStatus === tab.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105" : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar pb-10">
                        <AnimatePresence mode="popLayout">
                            {filteredComplaints.length === 0 ? (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="py-32 flex flex-col items-center justify-center text-center space-y-6 bg-muted/20 rounded-[3rem] border-2 border-dashed border-muted-foreground/10"
                                >
                                    <div className="size-24 bg-card rounded-[2rem] shadow-xl flex items-center justify-center rotate-6 border border-primary/10">
                                        <Search size={40} className="text-muted-foreground/30 ring-inset" />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-2xl font-black text-foreground uppercase tracking-tight">Queue Clear</p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{strings.NO_DATA_FOUND}</p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => setSelectedStatus('all')} className="rounded-xl px-8 uppercase tracking-widest text-[10px] font-black border-2">
                                        View All
                                    </Button>
                                </motion.div>
                            ) : (
                                filteredComplaints.map((item, index) => (
                                    <Link key={item._id} href={`/admin/complaint/${item._id}`}>
                                        <motion.div 
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="group bg-card p-5 rounded-[2.5rem] shadow-sm border border-border hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/20 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative overflow-hidden"
                                        >
                                            <div className="absolute right-0 top-0 h-full w-1.5 bg-primary/10 group-hover:bg-primary transition-colors" />
                                            
                                            <div className="flex items-center gap-6">
                                                <div className="relative size-20 rounded-3xl overflow-hidden bg-muted group-hover:bg-primary/5 transition-colors p-1 shadow-inner shrink-0">
                                                    {item.imageUrl ? (
                                                        <Image src={item.imageUrl} alt={item.title} fill className="object-cover rounded-2xl p-1" />
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center opacity-10 group-hover:opacity-20 transition-opacity">
                                                            <Activity className="size-10 text-primary" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="space-y-1.5 overflow-hidden">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">#{item.complaintId || item._id.slice(-6).toUpperCase()}</span>
                                                        <div className="size-1 bg-muted-foreground/20 rounded-full" />
                                                        <Badge variant="outline" className="text-[9px] font-black border-primary/20 text-primary bg-primary/5 py-0 px-2 rounded-md">
                                                            {item.category}
                                                        </Badge>
                                                    </div>
                                                    <h4 className="text-xl font-black text-foreground line-clamp-1 group-hover:text-primary transition-colors uppercase tracking-tight leading-none">{item.title}</h4>
                                                    <div className="flex items-center gap-4 text-muted-foreground">
                                                        <div className="flex items-center gap-1.5">
                                                            <Calendar className="size-3" />
                                                            <span className="text-[10px] font-bold uppercase tracking-widest">{new Date(item.createdAt).toLocaleDateString()}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className="size-3" />
                                                            <span className="text-[10px] font-bold uppercase tracking-widest">{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-border/50 pt-4 sm:border-none sm:pt-0 shrink-0">
                                                <div className={cn(
                                                    "px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ring-1 ring-inset",
                                                    item.status === 'resolved' ? "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20" :
                                                    item.status === 'rejected' ? "bg-destructive/10 text-destructive ring-destructive/20" :
                                                    item.status === 'inprogress' ? "bg-blue-500/10 text-blue-500 ring-blue-500/20" : "bg-orange-500/10 text-orange-500 ring-orange-500/20"
                                                )}>
                                                    {item.status || 'unresolved'}
                                                </div>
                                                <div className="size-14 rounded-2xl bg-muted group-hover:bg-primary group-hover:text-primary-foreground transition-all flex items-center justify-center text-muted-foreground shadow-sm group-hover:shadow-primary/20 group-hover:shadow-xl group-hover:rotate-12">
                                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </Container>
    );
}

