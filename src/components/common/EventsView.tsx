'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Trash2, Clock, MapPin, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllEvents, deleteEvent } from '@/lib/api';
import { useAppSelector } from '@/hooks/useRedux';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import ConfirmationModal from './ConfirmationModal';
import { useRouter } from 'next/navigation';

export default function EventsView({ isAdmin }: { isAdmin?: boolean }) {
    const strings = useTranslation();
    const router = useRouter();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const months = [
        strings.JANUARY, strings.FEBRUARY, strings.MARCH, strings.APRIL, 
        strings.MAY, strings.JUNE, strings.JULY, strings.AUGUST, 
        strings.SEPTEMBER, strings.OCTOBER, strings.NOVEMBER, strings.DECEMBER
    ];

    const days = [
        strings.SUN, strings.MON, strings.TUE, strings.WED, strings.THU, strings.FRI, strings.SAT
    ];

    const calendarDays = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const daysArr = [];
        for (let i = 1; i <= daysInMonth; i++) {
            daysArr.push(new Date(year, month, i));
        }
        return daysArr;
    }, [currentDate]);

    useEffect(() => {
        const fetchEvents = async () => {
            setIsLoading(true);
            try {
                const day = selectedDate.getDate().toString().padStart(2, '0');
                const month = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
                const year = selectedDate.getFullYear();
                const query = `?year=${year}&month=${month}&day=${day}`;
                const res = await getAllEvents(query);
                setEvents(res);
            } catch (error) {
                toast.error('Failed to load events');
            } finally {
                setIsLoading(false);
            }
        };
        fetchEvents();
    }, [selectedDate]);

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteEvent(deleteId);
            toast.success('Event deleted');
            setEvents(events.filter(e => e._id !== deleteId));
        } catch (error) {
            toast.error('Failed to delete event');
        } finally {
            setDeleteId(null);
        }
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return date.getDate() === today.getDate() && 
               date.getMonth() === today.getMonth() && 
               date.getFullYear() === today.getFullYear();
    };

    const isSelected = (date: Date) => {
        return date.getDate() === selectedDate.getDate() && 
               date.getMonth() === selectedDate.getMonth() && 
               date.getFullYear() === selectedDate.getFullYear();
    };

    const isFutureOrToday = (date: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
    };

    return (
        <div className="space-y-12">
            {/* Header / Calendar Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative">
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        <CalendarIcon className="text-primary size-10" strokeWidth={2.5} />
                        {strings.EVENT}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs ml-14">
                        {strings.SCHEDULE} & Community Activities
                    </p>
                </div>
                
                <div className="flex items-center gap-3 p-1.5 bg-card border-2 border-border/50 rounded-2xl shadow-sm">
                    <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
                        className="rounded-xl h-10 w-10 hover:bg-primary/5 hover:text-primary transition-all overflow-hidden"
                    >
                        <ChevronLeft size={20} />
                    </Button>
                    <span className="font-black text-foreground text-xs min-w-32 text-center uppercase tracking-[0.2em]">
                        {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </span>
                    <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
                        className="rounded-xl h-10 w-10 hover:bg-primary/5 hover:text-primary transition-all overflow-hidden"
                    >
                        <ChevronRight size={20} />
                    </Button>
                </div>
            </div>

            {/* Horizontal Date Picker */}
            <div className="relative group -mx-4 px-4 overflow-hidden">
                <div className="flex overflow-x-auto gap-4 pt-4 pb-8 no-scrollbar mask-fade">
                    {calendarDays.map((date, i) => (
                        <motion.button
                            key={i}
                            whileHover={{ y: -4, scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedDate(date)}
                            className={cn(
                                "flex flex-col items-center justify-center min-w-[70px] h-28 rounded-2xl transition-all relative border-2",
                                isSelected(date) 
                                    ? "bg-primary text-primary-foreground border-primary shadow-xl shadow-primary/20 -translate-y-2" 
                                    : "bg-card text-muted-foreground border-border/50 hover:border-primary/30 hover:text-foreground"
                            )}
                        >
                            <span className="text-center font-black text-xl tracking-tighter leading-none mb-1">{date.getDate().toString().padStart(2, '0')}</span>
                            <span className="text-[10px] uppercase font-black tracking-widest opacity-60">
                                {days[date.getDay()]}
                            </span>
                            {isToday(date) && (
                                <div className={cn("absolute -top-2 -right-2 size-5 rounded-full border-4 border-background flex items-center justify-center", isSelected(date) ? "bg-white" : "bg-primary")}>
                                     <Sparkles className={cn("size-2", isSelected(date) ? "text-primary" : "text-white")} />
                                </div>
                            )}
                            {isSelected(date) && (
                                <motion.div 
                                    layoutId="eventDot"
                                    className="absolute -bottom-2 size-2 bg-primary-foreground rounded-full shadow-lg shadow-black/20"
                                />
                            )}
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Events List Segment */}
            <Card className="border-none shadow-2xl shadow-primary/5 rounded-[3rem] bg-card overflow-hidden">
                <CardHeader className="p-8 md:p-12 border-b border-border/50 flex flex-col md:flex-row justify-between items-center gap-8 bg-muted/20">
                    <div className="space-y-2 text-center md:text-left">
                        <CardTitle className="text-3xl font-black text-foreground uppercase tracking-tight">
                            {months[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                        </CardTitle>
                        <div className="flex items-center justify-center md:justify-start gap-2">
                             <Badge variant="outline" className="font-black uppercase tracking-widest text-[10px] py-1 px-3 border-primary/20 bg-primary/5 text-primary">
                                {events.length} {strings.EVENTS_FOR_TODAY}
                             </Badge>
                        </div>
                    </div>
                    {isAdmin && isFutureOrToday(selectedDate) && (
                        <Button 
                            onClick={() => router.push(`/admin/events/add?date=${selectedDate.toISOString()}`)}
                            size="lg"
                            className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 group"
                        >
                            <Plus size={20} className="mr-2 group-hover:rotate-90 transition-transform duration-300" />
                            {strings.ADD_NEW_EVENT}
                        </Button>
                    )}
                </CardHeader>

                <CardContent className="p-6 md:p-10 space-y-6 min-h-[450px]">
                    <AnimatePresence mode="popLayout">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-80 space-y-4">
                                <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                                <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] animate-pulse">Syncing events...</p>
                            </div>
                        ) : events.length === 0 ? (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center h-80 text-center space-y-4"
                            >
                                <div className="size-24 bg-muted rounded-[2rem] flex items-center justify-center text-muted-foreground/20 rotate-12 mb-2">
                                    <CalendarIcon size={64} strokeWidth={1} />
                                </div>
                                <h3 className="text-xl font-black text-foreground/50 italic uppercase tracking-tighter">Quiet Day</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{strings.NO_DATA_FOUND}</p>
                            </motion.div>
                        ) : (
                            events.map((event, index) => (
                                <motion.div 
                                    key={event._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="group relative bg-muted/30 hover:bg-card border-none hover:shadow-2xl hover:shadow-primary/5 p-6 md:p-8 rounded-[2.5rem] transition-all duration-300 flex flex-col md:flex-row gap-8 items-start md:items-center overflow-hidden ring-1 ring-border/50 hover:ring-primary/20"
                                >
                                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/10 group-hover:bg-primary transition-colors" />
                                    
                                    <div className="flex-1 space-y-5">
                                        <div className="flex items-start gap-5">
                                            <div className="size-12 flex items-center justify-center rounded-2xl bg-primary/10 text-primary font-black text-lg shadow-sm shrink-0 border border-primary/10">
                                                {index + 1}
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none">{event.event}</h3>
                                                <div className="flex flex-wrap items-center gap-4">
                                                     <div className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                                        <Clock size={12} className="text-primary opacity-70" />
                                                        {event.time}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                                        <MapPin size={12} className="text-primary opacity-70" />
                                                        Community Center
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-muted-foreground font-medium leading-relaxed italic ml-1 relative pl-6">
                                            <span className="absolute left-0 top-0 text-3xl text-primary/20 leading-none">“</span>
                                            {event.eventDescription}
                                        </p>
                                    </div>

                                    {isAdmin && (
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            onClick={() => {
                                                setDeleteId(event._id);
                                                setShowDeleteModal(true);
                                            }}
                                            className="h-14 w-14 rounded-2xl bg-background border-2 border-border/50 text-muted-foreground hover:text-destructive hover:border-destructive/20 hover:bg-destructive/5 transition-all shrink-0 shadow-sm"
                                        >
                                            <Trash2 size={24} />
                                        </Button>
                                    )}
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </CardContent>
            </Card>

            <ConfirmationModal 
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteId(null);
                }}
                onConfirm={handleDelete}
                title={strings.REMOVE_EVENT}
                message={strings.DELETE_MSG}
                confirmText={strings.REMOVE_EVENT}
                cancelText={strings.CANCEL}
                type="danger"
            />
        </div>
    );
}
