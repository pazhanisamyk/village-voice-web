'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Edit3, Calendar, FileText, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllUserComplaint, getAllComplaintBox } from '@/lib/api';
import CustomButton from '@/components/common/CustomButton';
import { toast } from 'sonner';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AdminCategoryDetailsPage() {
    const strings = useTranslation();
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [box, setBox] = useState<any>(null);
    const [complaints, setComplaints] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [allComplaints, allBoxes] = await Promise.all([
                    getAllUserComplaint(),
                    getAllComplaintBox()
                ]);

                const foundBox = allBoxes.find((b: any) => b._id === id);
                if (foundBox) {
                    setBox(foundBox);
                    const filtered = allComplaints.filter((c: any) => c.category === foundBox.category);
                    setComplaints(filtered);
                }
            } catch (error) {
                toast.error('Failed to load category details');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (isLoading) return <div className="p-8 text-center font-bold">Loading...</div>;
    if (!box) return <div className="p-8 text-center text-red-500 font-bold">Category not found</div>;

    return (
        <div className="space-y-10">
            <div className="flex items-center gap-6">
                <button 
                    onClick={() => router.back()}
                    className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm hover:bg-gray-50 transition-all text-gray-600"
                >
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-3xl font-black text-gray-800">{box.category}</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Category Card */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-1 space-y-6"
                >
                    <div className="bg-white rounded-[3rem] shadow-2xl p-8 border border-gray-50 flex flex-col items-center text-center">
                        <div className="relative size-40 rounded-[2.5rem] bg-gray-50 border-4 border-white shadow-xl overflow-hidden mb-6">
                             {box.imageUrl ? (
                                <Image src={box.imageUrl} alt={box.category} fill className="object-cover" />
                            ) : (
                                <div className="size-full flex items-center justify-center opacity-10">
                                     <Image src="/images/Img/transparent_logo.png" alt="Logo" width={80} height={80} />
                                </div>
                            )}
                        </div>
                        
                        <div className="space-y-4 w-full">
                            <h2 className="text-2xl font-black text-gray-800 leading-tight">{box.complaintBoxName}</h2>
                            <p className="text-gray-500 font-medium leading-relaxed italic line-clamp-3">"{box.description}"</p>
                            
                            <div className="pt-6 border-t border-gray-50 flex items-center justify-center gap-6">
                                <div className="text-center">
                                    <p className="text-2xl font-black text-gray-800 leading-none">{complaints.length}</p>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{strings.COMPLAINTS}</p>
                                </div>
                                <div className="w-px h-8 bg-gray-100" />
                                <div className="text-center">
                                    <p className="text-2xl font-black text-green-500 leading-none">
                                        {complaints.filter(c => c.status === 'resolved').length}
                                    </p>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{strings.SOLVED}</p>
                                </div>
                            </div>
                        </div>

                        <CustomButton 
                            onPress={() => router.push(`/admin/create?id=${id}`)}
                            title={`${strings.EDIT} ${strings.COMPLAINT_BOX}`}
                            gradientColors={['#FF4C4C', '#FF4C4C']}
                            className="mt-8 py-4 w-full"
                        >
                            <Edit3 size={18} />
                        </CustomButton>
                    </div>
                </motion.div>

                {/* Complaints List */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="px-6 text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={14} className="text-red-500" />
                        {box.category} {strings.COMPLAINTS}
                    </h3>
                    
                    <div className="space-y-4">
                        {complaints.length === 0 ? (
                            <div className="p-20 text-center bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-100 text-gray-300 font-bold italic">
                                {strings.NO_DATA_FOUND}
                            </div>
                        ) : (
                            complaints.map((item, index) => (
                                <Link key={item._id} href={`/admin/complaint/${item._id}`}>
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="bg-white p-6 rounded-[2.5rem] shadow-lg border border-gray-50 hover:shadow-2xl transition-all flex items-center justify-between group"
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className="relative size-20 rounded-2xl overflow-hidden bg-gray-50 p-2">
                                                {item.imageUrl ? (
                                                    <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
                                                ) : (
                                                    <div className="absolute inset-0 flex items-center justify-center opacity-10">
                                                        <Image src="/images/Img/transparent_logo.png" alt="Logo" width={50} height={50} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">#{item.complaintId || item._id.slice(-6).toUpperCase()}</span>
                                                <h4 className="text-lg font-black text-gray-800 group-hover:text-red-500 transition-colors">{item.title}</h4>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className={cn(
                                                        "text-[10px] font-black uppercase px-2 py-0.5 rounded-lg",
                                                        item.status === 'resolved' ? "bg-green-50 text-green-500" : 
                                                        item.status === 'rejected' ? "bg-red-50 text-red-500" : 
                                                        item.status === 'inprogress' ? "bg-blue-50 text-blue-500" : "bg-orange-50 text-orange-500"
                                                    )}>
                                                        {item.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 p-3 rounded-xl group-hover:bg-red-500 group-hover:text-white transition-all text-gray-300">
                                            <ArrowRight size={20} />
                                        </div>
                                    </motion.div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
