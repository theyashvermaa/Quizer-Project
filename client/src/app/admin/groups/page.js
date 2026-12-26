'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, Plus, Copy, Check, ArrowRight, ArrowLeft } from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const ADMIN_ROLES = ['admin'];

export default function AdminGroupsPage() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState('');
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const res = await api.get('/groups');
                setGroups(res.data.groups || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load groups.');
            } finally {
                setLoading(false);
            }
        };

        fetchGroups();
    }, []);

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        setFormError('');
        setCreating(true);

        try {
            const res = await api.post('/groups', { name, description });
            setGroups((prev) => [res.data.group, ...prev]);
            setName('');
            setDescription('');
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to create group.');
        } finally {
            setCreating(false);
        }
    };

    const handleCopyCode = async (group) => {
        try {
            await navigator.clipboard.writeText(group.inviteCode);
            setCopiedId(group._id);
            setTimeout(() => setCopiedId(null), 1500);
        } catch {
            setError('Could not copy invite code.');
        }
    };

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mb-6"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 mb-8"
                    >
                        <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                            Group Management
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight">Your Groups</h1>
                        <p className="text-fg-muted text-sm mt-2">
                            Create classrooms or batches, share their invite code, and manage members.
                        </p>

                        <form
                            onSubmit={handleCreateGroup}
                            className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                        >
                            <div className="md:col-span-4">
                                <label htmlFor="group-name" className="block text-sm font-medium mb-1.5">
                                    Group Name
                                </label>
                                <input
                                    id="group-name"
                                    type="text"
                                    placeholder="e.g. KCC CSE – 4th Year"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                />
                            </div>

                            <div className="md:col-span-5">
                                <label htmlFor="group-desc" className="block text-sm font-medium mb-1.5">
                                    Description (optional)
                                </label>
                                <input
                                    id="group-desc"
                                    type="text"
                                    placeholder="e.g. DBMS Section A Batch"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                />
                            </div>

                            <div className="md:col-span-3">
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-2.5 px-4 hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <Plus size={18} />
                                    {creating ? 'Creating...' : 'Create Group'}
                                </button>
                            </div>
                        </form>

                        {formError && (
                            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600">
                                {formError}
                            </div>
                        )}
                    </motion.div>

                    {error && (
                        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-16 text-fg-muted">
                            <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                            Loading your groups...
                        </div>
                    ) : groups.length === 0 ? (
                        <div className="bg-surface/80 backdrop-blur-md border border-border rounded-2xl p-12 text-center">
                            <Users size={36} className="mx-auto text-accent mb-3" />
                            <h2 className="text-lg font-semibold">No groups yet</h2>
                            <p className="text-sm text-fg-muted mt-1">
                                Create your first group above to get an invite code for students.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {groups.map((group, index) => (
                                <motion.div
                                    key={group._id}
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: index * 0.06 }}
                                    className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg flex flex-col justify-between hover:-translate-y-1 transition-transform"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <h2 className="text-xl font-bold leading-snug">
                                                {group.name}
                                            </h2>
                                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-primary/20 text-accent px-2.5 py-1 text-xs font-semibold">
                                                <Users size={12} />
                                                {group.members?.length || 0}
                                            </span>
                                        </div>

                                        <p className="text-sm text-fg-muted mb-5 min-h-[2.5rem]">
                                            {group.description || 'No description provided.'}
                                        </p>

                                        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-bg px-3 py-2 mb-5">
                                            <div>
                                                <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                    Invite Code
                                                </p>
                                                <p className="font-mono font-bold text-sm tracking-widest text-accent">
                                                    {group.inviteCode}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleCopyCode(group)}
                                                aria-label={`Copy invite code for ${group.name}`}
                                                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-fg hover:bg-primary/20 transition cursor-pointer"
                                            >
                                                {copiedId === group._id ? (
                                                    <>
                                                        <Check size={14} className="text-green-600" />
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

                                    <Link
                                        href={`/admin/groups/${group._id}`}
                                        className="inline-flex items-center justify-center gap-2 w-full rounded-lg border border-border bg-bg/60 py-2.5 text-sm font-semibold text-fg hover:bg-primary hover:text-[#2b1d12] hover:border-primary transition"
                                    >
                                        Manage Members
                                        <ArrowRight size={16} />
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}
