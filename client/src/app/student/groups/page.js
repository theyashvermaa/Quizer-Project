'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Users, LogIn, CheckCircle2 } from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const STUDENT_ROLES = ['student'];

export default function StudentGroupsPage() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [inviteCode, setInviteCode] = useState('');
    const [joining, setJoining] = useState(false);
    const [joinError, setJoinError] = useState('');
    const [joinSuccess, setJoinSuccess] = useState('');

    const fetchGroups = async () => {
        try {
            const res = await api.get('/groups');
            setGroups(res.data.groups || []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load your groups.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    const handleJoinGroup = async (e) => {
        e.preventDefault();
        setJoinError('');
        setJoinSuccess('');
        setJoining(true);

        try {
            const res = await api.post('/groups/join', {
                inviteCode: inviteCode.trim().toUpperCase(),
            });
            setJoinSuccess(res.data.message || 'Group joined successfully!');
            setInviteCode('');
            await fetchGroups();
        } catch (err) {
            setJoinError(err.response?.data?.message || 'Failed to join group.');
        } finally {
            setJoining(false);
        }
    };

    return (
        <ProtectedRoute allowedRoles={STUDENT_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-6xl mx-auto px-6 py-10">
                    <Link
                        href="/student"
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
                            Student Groups
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight">Join a Group</h1>
                        <p className="text-fg-muted text-sm mt-2">
                            Enter the invite code shared by your instructor to join a classroom or batch.
                        </p>

                        <form
                            onSubmit={handleJoinGroup}
                            className="mt-6 flex flex-col sm:flex-row gap-4 items-stretch sm:items-end"
                        >
                            <div className="flex-1">
                                <label htmlFor="invite-code" className="block text-sm font-medium mb-1.5">
                                    Group Invite Code
                                </label>
                                <input
                                    id="invite-code"
                                    type="text"
                                    placeholder="e.g. A3F9C21B"
                                    value={inviteCode}
                                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                    required
                                    className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 font-mono uppercase tracking-widest text-fg placeholder:text-fg-muted placeholder:tracking-normal placeholder:font-sans outline-none focus:ring-2 focus:ring-primary/50 transition"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={joining}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-2.5 px-6 hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
                            >
                                <LogIn size={18} />
                                {joining ? 'Joining...' : 'Join Group'}
                            </button>
                        </form>

                        {joinError && (
                            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600">
                                {joinError}
                            </div>
                        )}

                        {joinSuccess && (
                            <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-2.5 text-sm text-green-700 dark:text-green-400">
                                <CheckCircle2 size={16} />
                                {joinSuccess}
                            </div>
                        )}
                    </motion.div>

                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Users size={20} className="text-accent" />
                        My Joined Groups ({groups.length})
                    </h2>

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
                            <h3 className="text-lg font-semibold">You haven&apos;t joined any groups yet</h3>
                            <p className="text-sm text-fg-muted mt-1">
                                Ask your instructor for an invite code and enter it above.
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
                                    className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg flex flex-col justify-between"
                                >
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">{group.name}</h3>
                                        <p className="text-sm text-fg-muted mb-5">
                                            {group.description || 'No description provided.'}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-border text-xs text-fg-muted flex items-center justify-between gap-2">
                                        <span>
                                            Instructor:{' '}
                                            <span className="font-semibold text-fg">
                                                {group.createdBy?.name || 'Admin'}
                                            </span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/20 text-accent px-2.5 py-0.5 font-semibold">
                                            <Users size={11} />
                                            {group.members?.length || 0}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}
