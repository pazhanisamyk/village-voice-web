'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Vote, RefreshCw, BarChart3, Clock, CheckCircle2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSelector } from '@/hooks/useRedux';
import { getAllPolls, voteInPoll } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function UserPollsPage() {
    const strings = useTranslation();
    const userData = useAppSelector(state => state.auth.userData);
    
    const [polls, setPolls] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'active' | 'closed'>('active');
    
    // Store selected option per poll before casting vote
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
    // Store voting loading state per poll
    const [isVoting, setIsVoting] = useState<Record<string, boolean>>({});
    // Store locally voted polls in current session to highlight user selection
    const [sessionVotes, setSessionVotes] = useState<Record<string, string>>({});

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

    const handleVote = async (pollId: string) => {
        const optionId = selectedOptions[pollId];
        if (!optionId) {
            toast.error(strings.SELECT_OPTION || 'Please select an option first');
            return;
        }

        setIsVoting(prev => ({ ...prev, [pollId]: true }));
        try {
            await voteInPoll({ pollId, optionId });
            toast.success(strings.SUCCESS_MSG || 'Vote cast successfully');
            
            // Track session vote to display a "Your Vote" label
            setSessionVotes(prev => ({ ...prev, [pollId]: optionId }));
            
            // Refresh polls to show updated stats
            await fetchPollsData();
        } catch (error: any) {
            const errMsg = error?.response?.data?.message || 'Failed to cast your vote';
            toast.error(errMsg);
        } finally {
            setIsVoting(prev => ({ ...prev, [pollId]: false }));
        }
    };

    const getPollTotalVotes = (poll: any) => {
        return poll.options.reduce((acc: number, curr: any) => acc + curr.votes, 0);
    };

    const isPollExpired = (poll: any) => {
        return new Date() > new Date(poll.expiresAt);
    };

    const hasUserVoted = (poll: any) => {
        const userId = userData?._id || userData?.id;
        return poll.votedUserIds?.includes(userId) || !!sessionVotes[poll._id];
    };

    const filteredPolls = polls.filter(poll => {
        const expired = isPollExpired(poll);
        if (activeTab === 'active') {
            return !expired;
        } else {
            return expired;
        }
    });

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative group">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-primary rounded-full hidden md:block" />
                <div className="space-y-1">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl">
                            <Vote className="text-primary size-8" strokeWidth={2.5} />
                        </div>
                        {strings.POLLS || 'Community Polls'}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px] ml-1">
                        Cast your vote and view results on village proposals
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

                    <div className="bg-muted p-1.5 rounded-2xl flex items-center gap-1.5 border">
                        <button
                            onClick={() => setActiveTab('active')}
                            className={cn(
                                "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
                                activeTab === 'active' 
                                    ? "bg-primary text-white shadow-md shadow-primary/20" 
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            Active
                        </button>
                        <button
                            onClick={() => setActiveTab('closed')}
                            className={cn(
                                "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
                                activeTab === 'closed' 
                                    ? "bg-primary text-white shadow-md shadow-primary/20" 
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {strings.EXPIRED || 'Closed'}
                        </button>
                    </div>
                </div>
            </header>

            {/* Polls Content */}
            <div className="relative">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                            <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                            <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] animate-pulse">Syncing polls...</p>
                        </div>
                    ) : filteredPolls.length === 0 ? (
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
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                    No {activeTab === 'active' ? 'active' : 'closed'} community polls found.
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {filteredPolls.map((poll, index) => {
                                const totalVotes = getPollTotalVotes(poll);
                                const expired = isPollExpired(poll);
                                const voted = hasUserVoted(poll);
                                const selectedOptionId = selectedOptions[poll._id];
                                const loadingVote = isVoting[poll._id] || false;

                                return (
                                    <motion.div 
                                        key={poll._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ y: -4 }}
                                        className="group"
                                    >
                                        <Card className="bg-card rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 border-none transition-all duration-300 overflow-hidden h-full flex flex-col group-hover:ring-1 group-hover:ring-primary/20">
                                            <CardContent className="p-8 space-y-6 flex flex-col h-full justify-between">
                                                <div className="space-y-4">
                                                    {/* Badges row */}
                                                    <div className="flex items-center justify-between gap-3">
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="outline" className={cn(
                                                                "font-black uppercase tracking-widest text-[8px] py-1 px-3.5 border shadow-sm",
                                                                expired 
                                                                    ? "bg-muted text-muted-foreground border-border" 
                                                                    : "bg-green-50 text-green-600 border-green-200"
                                                            )}>
                                                                {expired ? (strings.EXPIRED || 'Expired') : 'Active'}
                                                            </Badge>

                                                            {voted && (
                                                                <Badge variant="info" className="font-black uppercase tracking-widest text-[8px] py-1 px-3.5">
                                                                    Voted
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        
                                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                                            <Clock size={12} className="text-primary/60" />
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

                                                {/* Options list / Selection or Results */}
                                                <div className="space-y-4 my-6 flex-1">
                                                    {!voted && !expired ? (
                                                        // Render interactive radio-like selections
                                                        <div className="space-y-3">
                                                            {poll.options.map((option: any) => {
                                                                const isSelected = selectedOptionId === option._id;
                                                                return (
                                                                    <button
                                                                        key={option._id}
                                                                        onClick={() => setSelectedOptions(prev => ({ ...prev, [poll._id]: option._id }))}
                                                                        className={cn(
                                                                            "w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3",
                                                                            isSelected 
                                                                                ? "border-primary bg-primary/5 text-primary shadow-md" 
                                                                                : "border-border/60 bg-muted/30 hover:border-primary/40 text-foreground"
                                                                        )}
                                                                    >
                                                                        <span className="font-bold text-sm">{option.optionText}</span>
                                                                        <div className={cn(
                                                                            "size-5 rounded-full border-2 flex items-center justify-center shrink-0",
                                                                            isSelected ? "border-primary bg-primary text-white" : "border-muted-foreground/30"
                                                                        )}>
                                                                            {isSelected && <div className="size-2 rounded-full bg-white" />}
                                                                        </div>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    ) : (
                                                        // Render results breakdown
                                                        <div className="space-y-4">
                                                            {poll.options.map((option: any) => {
                                                                const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                                                                const isVotedOption = sessionVotes[poll._id] === option._id;
                                                                
                                                                return (
                                                                    <div key={option._id} className="space-y-2">
                                                                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                                            <span className="text-foreground line-clamp-1 flex items-center gap-1.5">
                                                                                {option.optionText}
                                                                                {isVotedOption && (
                                                                                    <span className="inline-flex items-center gap-1 text-[8px] bg-primary/10 text-primary border border-primary/20 rounded-md px-1.5 py-0.5 font-black uppercase tracking-widest shrink-0">
                                                                                        <CheckCircle2 size={10} className="text-primary" />
                                                                                        Your Vote
                                                                                    </span>
                                                                                )}
                                                                            </span>
                                                                            <span>{percentage}% ({option.votes} votes)</span>
                                                                        </div>
                                                                        <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                                                                            <motion.div 
                                                                                initial={{ width: 0 }}
                                                                                animate={{ width: `${percentage}%` }}
                                                                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                                                                className="h-full rounded-full bg-primary"
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Card footer */}
                                                <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-4">
                                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/5 text-primary rounded-lg border border-primary/10">
                                                        <BarChart3 size={12} />
                                                        <span className="text-[9px] font-black uppercase tracking-widest">
                                                            {totalVotes} {strings.TOTAL_VOTES || 'Votes'}
                                                        </span>
                                                    </div>

                                                    {!voted && !expired && (
                                                        <Button 
                                                            onClick={() => handleVote(poll._id)}
                                                            disabled={!selectedOptionId}
                                                            isLoading={loadingVote}
                                                            className="rounded-2xl h-11 px-5 text-xs font-black uppercase tracking-widest"
                                                        >
                                                            {strings.VOTE || 'Cast Vote'}
                                                        </Button>
                                                    )}
                                                    
                                                    {voted && !expired && (
                                                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                                                            {strings.VOTE_LOCKED_MSG || 'Vote Locked'}
                                                        </span>
                                                    )}

                                                    {expired && (
                                                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                                                            {strings.EXPIRED || 'Closed'}
                                                        </span>
                                                    )}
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
        </Container>
    );
}
