'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, User, Lock, Save } from 'lucide-react';

import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import PasswordInput from '@/components/PasswordInput';
import PasswordRequirements, { isStrongPassword } from '@/components/PasswordRequirements';

export default function EditProfilePage() {
    const { user, updateUser } = useAuth();

    const [name, setName] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [savingName, setSavingName] = useState(false);
    const [nameError, setNameError] = useState('');
    const [nameSuccess, setNameSuccess] = useState('');

    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    useEffect(() => {
        if (user?.name) {
            setName(user.name);
        }
    }, [user?.name]);

    const handleSaveName = async (e) => {
        e.preventDefault();
        setNameError('');
        setNameSuccess('');
        setSavingName(true);

        try {
            const res = await api.patch('/auth/profile', { name: name.trim() });
            updateUser(res.data.user);
            setNameSuccess('Profile name updated successfully!');
        } catch (err) {
            setNameError(err.response?.data?.message || 'Failed to update name.');
        } finally {
            setSavingName(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (!isStrongPassword(newPassword)) {
            setPasswordError('Please meet all new password requirements below.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }

        setSavingPassword(true);

        try {
            await api.patch('/auth/profile', {
                currentPassword,
                newPassword,
            });
            setPasswordSuccess('Password updated successfully!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setPasswordError(err.response?.data?.message || 'Failed to update password.');
        } finally {
            setSavingPassword(false);
        }
    };

    const dashboardHref = user?.role === 'admin' ? '/admin' : '/student';
    const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

    return (
        <ProtectedRoute>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-3xl mx-auto px-6 py-10 space-y-6">
                    <Link
                        href={dashboardHref}
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    {/* Profile Overview */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 flex items-center gap-5"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-primary text-[#2b1d12] font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-md">
                            {initial}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-2xl font-bold truncate">{user?.name}</h1>
                            <p className="text-sm text-fg-muted truncate">{user?.email}</p>
                            <span className="inline-block mt-1.5 rounded-full bg-primary/20 text-accent px-3 py-0.5 text-xs font-semibold capitalize">
                                {user?.role}
                            </span>
                        </div>
                    </motion.div>

                    {/* Update Name */}
                    <motion.form
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.06 }}
                        onSubmit={handleSaveName}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 space-y-4"
                    >
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <User size={18} className="text-accent" />
                            Edit Profile
                        </h2>

                        <div>
                            <label htmlFor="profile-name" className="block text-sm font-medium mb-1.5">
                                Full Name
                            </label>
                            <input
                                id="profile-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg outline-none focus:ring-2 focus:ring-primary/50 transition"
                            />
                        </div>

                        <div>
                            <label htmlFor="profile-email" className="block text-sm font-medium mb-1.5">
                                Email Address
                            </label>
                            <input
                                id="profile-email"
                                type="email"
                                value={user?.email || ''}
                                disabled
                                className="w-full rounded-lg border border-border bg-bg/50 px-4 py-2.5 text-fg-muted cursor-not-allowed"
                            />
                        </div>

                        {nameError && (
                            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600">
                                {nameError}
                            </div>
                        )}
                        {nameSuccess && (
                            <div className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-2.5 text-sm text-green-700 dark:text-green-400">
                                <CheckCircle2 size={16} />
                                {nameSuccess}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={savingName}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold px-6 py-2.5 text-sm hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                        >
                            <Save size={16} />
                            {savingName ? 'Saving...' : 'Save Changes'}
                        </button>
                    </motion.form>

                    {/* Change Password */}
                    <motion.form
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.12 }}
                        onSubmit={handleChangePassword}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 space-y-4"
                    >
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Lock size={18} className="text-accent" />
                            Change Password
                        </h2>

                        <div>
                            <label htmlFor="current-password" className="block text-sm font-medium mb-1.5">
                                Current Password
                            </label>
                            <PasswordInput
                                id="current-password"
                                placeholder="Enter current password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                                autoComplete="current-password"
                                className="py-2.5"
                            />
                        </div>

                        <div>
                            <label htmlFor="new-password" className="block text-sm font-medium mb-1.5">
                                New Password
                            </label>
                            <PasswordInput
                                id="new-password"
                                placeholder="Create a strong password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                                className="py-2.5"
                            />
                            <PasswordRequirements password={newPassword} />
                        </div>

                        <div>
                            <label htmlFor="confirm-password" className="block text-sm font-medium mb-1.5">
                                Confirm New Password
                            </label>
                            <PasswordInput
                                id="confirm-password"
                                placeholder="Re-enter new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                                className="py-2.5"
                            />
                        </div>

                        {passwordError && (
                            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600">
                                {passwordError}
                            </div>
                        )}
                        {passwordSuccess && (
                            <div className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-2.5 text-sm text-green-700 dark:text-green-400">
                                <CheckCircle2 size={16} />
                                {passwordSuccess}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={savingPassword}
                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-bg/70 text-fg font-semibold px-6 py-2.5 text-sm hover:bg-bg transition disabled:opacity-60 cursor-pointer"
                        >
                            <Lock size={16} />
                            {savingPassword ? 'Updating...' : 'Update Password'}
                        </button>
                    </motion.form>
                </section>
            </main>
        </ProtectedRoute>
    );
}
