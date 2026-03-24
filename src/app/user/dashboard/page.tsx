'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, ChevronRight, MessageSquare, Sparkles, TrendingUp, Info, Calendar, User } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllComplaintBox } from '@/lib/api';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Container } from '@/components/ui/Container';

export default function UserDashboard() {
    const strings = useTranslation();
    const [complaintBoxes, setComplaintBoxes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getAllComplaintBox();
                setComplaintBoxes(res);
            } catch (error) {
                toast.error('Failed to load complaint categories');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredBoxes = complaintBoxes.filter(box => 
        box.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="space-y-10 animate-pulse">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3">
                        <div className="h-10 w-64 bg-muted rounded-2xl" />
                        <div className="h-4 w-48 bg-muted rounded-lg" />
                    </div>
                    <div className="h-14 w-full md:w-96 bg-muted rounded-2xl" />
                </div>
                <div className="h-56 bg-muted rounded-[3rem]" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {[1,2,3,4,5,6,7,8,9,10].map(i => (
                        <div key={i} className="aspect-[4/5] bg-muted rounded-[2.5rem]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
            {/* Header / Search Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-primary rounded-full hidden md:block" />
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase leading-none">
                        {strings.VILLAGE_COMPLAINT_BOX}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
                        {strings.WELCOME_MSG}
                    </p>
                </div>
                
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="relative group w-full md:w-[320px]">
                        <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-5" />
                        <input 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={strings.SEARCH_COMPLAINTS}
                            className="w-full pl-14 pr-6 py-4 bg-card border-2 border-border/50 rounded-2xl shadow-sm focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <Link href="/user/events">
                            <Button variant="outline" className="rounded-full h-12 px-6 border-2 font-black uppercase tracking-widest text-[10px]">
                                <Calendar className="mr-2 size-4" />
                                {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                            </Button>
                        </Link>
                        <Link href="/user/settings">
                            <div className="size-12 rounded-full overflow-hidden border-2 border-primary/20 p-1 shadow-xl cursor-pointer hover:border-primary transition-colors">
                                <div className="w-full h-full rounded-full bg-primary/10 flex items-center justify-center">
                                    <User size={20} className="text-primary" />
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Premium Banner Section */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative h-64 md:h-72 rounded-[3.5rem] overflow-hidden group shadow-2xl shadow-primary/10 border-none"
            >
                {/* Background animations */}
                <div className="absolute inset-0 bg-primary overflow-hidden">
                    <div className="absolute top-[-50%] right-[-10%] w-[70%] h-[150%] bg-white/10 blur-[100px] rounded-full animate-pulse transition-all duration-3000" />
                    <div className="absolute bottom-[-20%] left-[-10%] w-[40%] h-[80%] bg-black/10 blur-[80px] rounded-full" />
                </div>

                <div className="absolute inset-0 p-10 md:p-14 flex flex-col justify-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full w-fit mb-6 border border-white/20">
                         <Sparkles className="size-4 text-white" />
                         <span className="text-[10px] font-black text-white uppercase tracking-widest">Community Voice</span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-black text-white max-w-2xl leading-[1.1] tracking-tighter uppercase mb-4">
                        Voice your opinion for a <span className="text-black/30">better tomorrow.</span>
                    </h2>
                    <p className="text-primary-foreground/80 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                        <TrendingUp size={16} />
                        Be the change you want to see.
                    </p>
                </div>

                <div className="absolute right-10 top-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity duration-500 group-hover:scale-110">
                    <MessageSquare size={180} strokeWidth={1} className="text-white" />
                </div>
            </motion.div>

            {/* Categories Segment */}
            <div className="space-y-8">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-4">
                         <div className="size-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                            <Info className="text-primary size-5" />
                        </div>
                        <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">{strings.COMPLAINT_BOX}</h3>
                    </div>
                    <div className="h-px flex-1 bg-border/50 mx-8 hidden sm:block" />
                    <Badge variant="secondary" className="font-black uppercase tracking-widest text-[9px] py-1 px-3">
                        {filteredBoxes.length} Categories
                    </Badge>
                </div>

                <AnimatePresence mode="popLayout">
                    {filteredBoxes.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-32 bg-muted/20 rounded-[3rem] border-2 border-dashed border-border/50 space-y-4"
                        >
                            <div className="size-20 bg-card rounded-3xl mx-auto flex items-center justify-center shadow-xl mb-4 text-muted-foreground/20 rotate-12">
                                <SearchIcon size={40} />
                            </div>
                            <p className="text-xl font-black text-foreground/50 uppercase tracking-tighter">{strings.NO_DATA_FOUND}</p>
                            <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="font-black uppercase tracking-widest text-[10px] text-primary">Clear search</Button>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                            {filteredBoxes.map((box, index) => (
                                <Link 
                                    key={box._id}
                                    href={`/user/complaint-box/${box._id}`}
                                >
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ y: -12 }}
                                        className="group h-full"
                                    >
                                        <Card className="h-full border-none shadow-sm hover:shadow-2xl hover:shadow-primary/10 rounded-[3rem] transition-all duration-300 bg-card overflow-hidden">
                                            <CardContent className="p-3 pb-6 flex flex-col h-full">
                                                <div className="relative aspect-[4/5] w-full rounded-[2.5rem] overflow-hidden bg-muted group-hover:bg-primary/5 transition-colors p-2 shadow-inner">
                                                    {box.imageUrl ? (
                                                        <Image 
                                                            src={box.imageUrl} 
                                                            alt={box.category} 
                                                            fill 
                                                            className="object-cover rounded-[2rem] p-1 scale-100 group-hover:scale-110 transition-transform duration-700"
                                                        />
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center opacity-10 group-hover:opacity-20 transition-opacity">
                                                            <Image 
                                                                src="/images/Img/transparent_logo.png" 
                                                                alt="Logo" 
                                                                width={100} 
                                                                height={100} 
                                                                className="object-contain"
                                                            />
                                                        </div>
                                                    )}
                                                    <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                                         <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3 flex items-center justify-center text-primary font-black uppercase text-[9px] tracking-widest shadow-xl">
                                                            Explore Now
                                                         </div>
                                                    </div>
                                                </div>
                                                <div className="mt-5 px-3 flex items-center justify-between gap-3">
                                                    <div className="space-y-1">
                                                        <span className="font-black text-foreground text-base md:text-lg line-clamp-1 uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">
                                                            {box.category}
                                                        </span>
                                                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Collect voice</p>
                                                    </div>
                                                    <div className="size-10 bg-muted rounded-2xl group-hover:bg-primary group-hover:text-primary-foreground transition-all flex items-center justify-center text-muted-foreground shrink-0 shadow-sm group-hover:shadow-lg group-hover:shadow-primary/20">
                                                        <ChevronRight size={18} />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Link>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </Container>
    );
}
