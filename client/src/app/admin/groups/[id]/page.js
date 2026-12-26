'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Copy, Check, Trash2, Users } from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const ADMIN_ROLES = ['admin'];

export default function AdminGroupDetailPage() {
    const { id } = useParams();

    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [removingId, setRemovingId] = useState(null);

    useEffect(() => {
        if (!id) return;

        const fetchGroup = async () => {
            try {
                const res = await api.get(`/groups/${id}`);
                setGroup(res.data.group);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load group.');
            } finally {
                setLoading(false);
            }
        };

        fetchGroup();
    }, [id]);

    const handleCopyCode = async () => {
        if (!group?.inviteCode) return;
        try {
            await navigator.clipboard.writeText(group.inviteCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setError('Could not copy invite code.');
        }
    };

    const handleRemoveMember = async (member) => {
        const confirmed = window.confirm(`Remove ${member.name} from ${group.name}?`);
        if (!confirmed) return;

        setRemovingId(member._id);
        setError('');

        try {
            await api.delete(`/groups/${id}/members/${member._id}`);
            setGroup((prev) => ({
                ...prev,
                members: prev.members.filter((m) => m._id !== member._id),
            }));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to remove member.');
        } finally {
            setRemovingId(null);
        }
    };

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-5xl mx-auto px-6 py-10">
                    <Link
                        href="/admin/groups"
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mb-6"
                    >
                        <ArrowLeft size={16} />
                        Back to Groups
                    </Link>

                    {loading ? (
                        <div className="text-center py-20 text-fg-muted">
                            <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                            Loading group details...
                        </div>
                    ) : !group ? (
                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-10 text-center">
                            <p className="text-red-600 font-medium">{error || 'Group not found.'}</p>
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4 }}
                                className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 mb-8"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                                            Group Details
                                        </p>
                                        <h1 className="text-3xl font-bold tracking-tight">
                                            {group.name}
                                        </h1>
                                        <p className="text-fg-muted text-sm mt-2">
                                            {group.description || 'No description provided.'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-xl border border-border bg-bg px-4 py-3 shrink-0">
                                        <div>
                                            <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                Invite Code
                                            </p>
                                            <p className="font-mono font-bold text-lg tracking-widest text-accent">
                                                {group.inviteCode}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-[#2b1d12] px-3 py-2 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check size={14} />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={14} />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: 0.08 }}
                                className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl overflow-hidden"
                            >
                                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                                    <h2 className="text-lg font-bold flex items-center gap-2">
                                        <Users size={18} className="text-accent" />
                                        Members ({group.members?.length || 0})
                                    </h2>
                                </div>

                                {!group.members || group.members.length === 0 ? (
                                    <div className="p-10 text-center text-fg-muted text-sm">
                                        No students have joined yet. Share the invite code{' '}
                                        <span className="font-mono font-bold text-accent">
                                            {group.inviteCode}
                                        </span>{' '}
                                        with your students!
                                    </div>
                                ) : (
                                    <div className="divide-y divide-border">
                                        {group.members.map((member) => (
                                            <div
                                                key={member._id}
                                                className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-bg/40 transition"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-fg truncate">
                                                        {member.name}
                                                    </p>
                                                    <p className="text-sm text-fg-muted truncate">
                                                        {member.email}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveMember(member)}
                                                    disabled={removingId === member._id}
                                                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                                >
                                                    <Trash2 size={14} />
                                                    {removingId === member._id ? 'Removing...' : 'Remove'}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        </>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}
