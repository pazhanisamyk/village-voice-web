'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Vote, Plus, Trash2, Inbox, RefreshCw, BarChart3, Clock } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllPolls, deletePoll } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { cn } from '@/lib/utils';

export default function AdminPollsPage() {
    const strings = useTranslation();
    const router = useRouter();
    const [polls, setPolls] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const fetchPollsData = async () => {
        try {
            const res = await getAllPolls();
            setPolls(res);
        } catch (error) {
            toast.error('Failed to load community polls');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPollsData();
    }, []);

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deletePoll(deleteId);
            toast.success('Poll deleted successfully');
            setPolls(polls.filter(p => p._id !== deleteId));
        } catch (error) {
            toast.error('Failed to delete poll');
        } finally {
            setShowDeleteModal(false);
            setDeleteId(null);
        }
    };

    const getPollTotalVotes = (poll: any) => {
        return poll.options.reduce((acc: number, curr: any) => acc + curr.votes, 0);
    };

    const isPollExpired = (poll: any) => {
        return new Date() > new Date(poll.expiresAt);
    };

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative group">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-red-500 rounded-full hidden md:block" />
                <div className="space-y-1">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        <div className="p-3 bg-red-500/10 rounded-2xl">
                            <Vote className="text-red-500 size-8" strokeWidth={2.5} />
                        </div>
                        {strings.POLLS || 'Community Polls'}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px] ml-1">
                        Collect opinions and coordinate community decisions
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                            setIsLoading(true);
                            fetchPollsData();
                        }}
                        disabled={isLoading}
                        className="rounded-xl h-12 w-12 border-2 text-muted-foreground hover:text-foreground shrink-0 shadow-sm"
                    >
                        <RefreshCw className={cn("size-5", isLoading && "animate-spin")} />
                    </Button>

                    <Link href="/admin/polls/create">
                        <Button 
                            size="lg"
                            className="rounded-2xl px-6 h-14 bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-red-500/20 group hover:translate-y-[-2px] transition-all"
                        >
                            <Plus size={18} className="mr-2 group-hover:rotate-90 transition-transform duration-300" />
                            {strings.CREATE_POLL || 'Create Poll'}
                        </Button>
                    </Link>
                </div>
            </header>

            {/* Polls Grid */}
            <div className="relative">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                            <div className="h-10 w-10 border-4 border-red-200 border-t-red-500 rounded-full animate-spin" />
                            <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] animate-pulse">Syncing polls...</p>
                        </div>
                    ) : polls.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-32 bg-card rounded-[4rem] border-2 border-dashed border-border flex flex-col items-center justify-center space-y-6 shadow-2xl shadow-primary/5"
                        >
                            <div className="size-24 bg-muted rounded-[2rem] flex items-center justify-center text-muted-foreground/20 rotate-12 mb-2 shadow-inner">
                                <Vote size={64} strokeWidth={1} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter italic">Silence in the ballots</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">No community polls have been created yet.</p>
                            </div>
                            <Link href="/admin/polls/create">
                                <Button size="lg" className="rounded-2xl px-10 uppercase tracking-widest font-black text-xs shadow-xl shadow-red-500/20 bg-red-500 hover:bg-red-600 text-white">
                                    Create first poll
                                </Button>
                            </Link>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {polls.map((poll, index) => {
                                const totalVotes = getPollTotalVotes(poll);
                                const expired = isPollExpired(poll);
                                return (
                                    <motion.div 
                                        key={poll._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ y: -4 }}
                                        className="group"
                                    >
                                        <Card className="bg-card rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-red-500/5 border-none transition-all duration-300 overflow-hidden h-full flex flex-col group-hover:ring-1 group-hover:ring-red-500/20">
                                            <CardContent className="p-8 space-y-6 flex flex-col h-full justify-between">
                                                <div className="space-y-4">
                                                    {/* Badges row */}
                                                    <div className="flex items-center justify-between gap-3">
                                                        <Badge variant="outline" className={cn(
                                                            "font-black uppercase tracking-widest text-[8px] py-1 px-3.5 border shadow-sm",
                                                            expired 
                                                                ? "bg-muted text-muted-foreground border-border" 
                                                                : "bg-green-50 text-green-600 border-green-200"
                                                        )}>
                                                            {expired ? (strings.EXPIRED || 'Expired') : 'Active'}
                                                        </Badge>
                                                        
                                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                                            <Clock size={12} className="text-red-500/60" />
                                                            <span className="text-[9px] font-black uppercase tracking-widest">
                                                                {strings.EXPIRES_ON || 'Expires'}: {new Date(poll.expiresAt).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Question */}
                                                    <h3 className="text-xl font-black text-foreground tracking-tight uppercase leading-snug">
                                                        {poll.question}
                                                    </h3>
                                                </div>

                                                {/* Options breakdown */}
                                                <div className="space-y-4 my-6 flex-1">
                                                    {poll.options.map((option: any) => {
                                                        const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                                                        return (
                                                            <div key={option._id} className="space-y-2">
                                                                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                                    <span className="text-foreground line-clamp-1">{option.optionText}</span>
                                                                    <span>{percentage}% ({option.votes} votes)</span>
                                                                </div>
                                                                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                                                                    <motion.div 
                                                                        initial={{ width: 0 }}
                                                                        animate={{ width: `${percentage}%` }}
                                                                        transition={{ duration: 0.8, ease: 'easeOut' }}
                                                                        className="h-full rounded-full bg-red-500"
                                                                    />
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                {/* Card footer */}
                                                <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-4">
                                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-500 rounded-lg border border-red-100">
                                                        <BarChart3 size={12} />
                                                        <span className="text-[9px] font-black uppercase tracking-widest">
                                                            {totalVotes} {strings.TOTAL_VOTES || 'Votes'}
                                                        </span>
                                                    </div>

                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => {
                                                            setDeleteId(poll._id);
                                                            setShowDeleteModal(true);
                                                        }}
                                                        className="h-10 w-10 rounded-xl bg-muted/50 border border-border/50 text-muted-foreground hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition-all shrink-0"
                                                    >
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </AnimatePresence>
            </div>

            <ConfirmationModal 
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteId(null);
                }}
                onConfirm={handleDelete}
                title={strings.REMOVE_POLL || 'Remove Poll'}
                message={strings.DELETE_POLL_MSG || 'Are you sure you want to delete this community poll?'}
                confirmText={strings.REMOVE_POLL || 'Remove Poll'}
                cancelText={strings.CANCEL || 'Cancel'}
                type="danger"
            />
        </Container>
    );
}
