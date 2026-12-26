'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Trash2, CheckCircle2, Users } from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import QuizLoader from '@/components/QuizLoader';

const ADMIN_ROLES = ['admin'];

const createEmptyQuestion = () => ({
    type: 'mcq',
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    numericMode: 'exact', // 'exact' | 'range'
    correctNumber: '',
    numericMin: '',
    numericMax: '',
    marks: 1,
});

const getDefaultDeadline = () => {
    const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export default function NewQuizPage() {
    const router = useRouter();

    const [groups, setGroups] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(true);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [group, setGroup] = useState('');
    const [durationMinutes, setDurationMinutes] = useState(30);
    const [deadline, setDeadline] = useState(getDefaultDeadline);
    const [maxTabSwitches, setMaxTabSwitches] = useState(3);
    const [showResults, setShowResults] = useState(true);
    const [marksMode, setMarksMode] = useState('all'); // 'all' | 'manual'
    const [globalMarks, setGlobalMarks] = useState(1);
    const [questions, setQuestions] = useState([createEmptyQuestion()]);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const res = await api.get('/groups');
                const fetched = res.data.groups || [];
                setGroups(fetched);
                if (fetched.length > 0) {
                    setGroup(fetched[0]._id);
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load groups.');
            } finally {
                setLoadingGroups(false);
            }
        };

        fetchGroups();
    }, []);

    const updateQuestion = (qIndex, field, value) => {
        setQuestions((prev) =>
            prev.map((q, i) => (i === qIndex ? { ...q, [field]: value } : q))
        );
    };

    const updateOption = (qIndex, optIndex, value) => {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== qIndex) return q;
                const nextOptions = [...q.options];
                nextOptions[optIndex] = value;
                return { ...q, options: nextOptions };
            })
        );
    };

    const addOption = (qIndex) => {
        setQuestions((prev) =>
            prev.map((q, i) =>
                i === qIndex ? { ...q, options: [...q.options, ''] } : q
            )
        );
    };

    const removeOption = (qIndex, optIndex) => {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== qIndex || q.options.length <= 2) return q;
                const nextOptions = q.options.filter((_, idx) => idx !== optIndex);
                const nextCorrect =
                    q.correctIndex >= nextOptions.length
                        ? nextOptions.length - 1
                        : q.correctIndex;
                return { ...q, options: nextOptions, correctIndex: nextCorrect };
            })
        );
    };

    const addQuestion = () => {
        setQuestions((prev) => [
            ...prev,
            {
                ...createEmptyQuestion(),
                marks: marksMode === 'all' ? Number(globalMarks) || 1 : 1,
            },
        ]);
    };

    const handleGlobalMarksChange = (value) => {
        setGlobalMarks(value);
        const numeric = Number(value) || 1;
        setQuestions((prev) => prev.map((q) => ({ ...q, marks: numeric })));
    };

    const handleMarksModeChange = (mode) => {
        setMarksMode(mode);
        if (mode === 'all') {
            const numeric = Number(globalMarks) || 1;
            setQuestions((prev) => prev.map((q) => ({ ...q, marks: numeric })));
        }
    };

    const removeQuestion = (qIndex) => {
        setQuestions((prev) =>
            prev.length <= 1 ? prev : prev.filter((_, i) => i !== qIndex)
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!group) {
            setError('Please select a group for this quiz.');
            return;
        }

        const cleanedQuestions = questions.map((q) => {
            const marksValue = marksMode === 'all' ? Number(globalMarks) || 1 : Number(q.marks) || 1;
            if (q.type === 'numeric') {
                if (q.numericMode === 'range') {
                    return {
                        type: 'numeric',
                        text: q.text.trim(),
                        options: [],
                        numericMin: q.numericMin === '' ? NaN : Number(q.numericMin),
                        numericMax: q.numericMax === '' ? NaN : Number(q.numericMax),
                        marks: marksValue,
                    };
                }
                return {
                    type: 'numeric',
                    text: q.text.trim(),
                    options: [],
                    correctNumber: q.correctNumber === '' ? NaN : Number(q.correctNumber),
                    numericMin: null,
                    numericMax: null,
                    marks: marksValue,
                };
            }
            return {
                type: 'mcq',
                text: q.text.trim(),
                options: q.options.map((opt) => opt.trim()),
                correctIndex: Number(q.correctIndex),
                marks: marksValue,
            };
        });

        for (let i = 0; i < cleanedQuestions.length; i++) {
            const q = cleanedQuestions[i];
            if (!q.text) {
                setError(`Question ${i + 1} is missing its text.`);
                return;
            }
            if (q.type === 'numeric') {
                if (questions[i].numericMode === 'range') {
                    if (!Number.isFinite(q.numericMin) || !Number.isFinite(q.numericMax)) {
                        setError(`Question ${i + 1} needs valid minimum and maximum numbers.`);
                        return;
                    }
                    if (q.numericMin > q.numericMax) {
                        setError(`Question ${i + 1} minimum cannot be greater than maximum.`);
                        return;
                    }
                } else if (!Number.isFinite(q.correctNumber)) {
                    setError(`Question ${i + 1} needs a valid numeric answer.`);
                    return;
                }
            } else {
                if (q.options.length < 2 || q.options.some((opt) => !opt)) {
                    setError(`Question ${i + 1} needs at least 2 non-empty options.`);
                    return;
                }
            }
        }

        const deadlineDate = new Date(deadline);
        if (Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
            setError('Deadline must be a valid future date and time.');
            return;
        }

        setSubmitting(true);

        try {
            const res = await api.post('/quizzes', {
                title: title.trim(),
                description: description.trim(),
                group,
                durationMinutes: Number(durationMinutes),
                deadline: deadlineDate.toISOString(),
                maxTabSwitches: Number(maxTabSwitches),
                showResults,
                questions: cleanedQuestions,
            });
            router.push(`/admin/quizzes/${res.data.quiz._id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create quiz.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            {submitting && (
                <div className="fixed inset-0 z-[95] flex items-center justify-center bg-bg/85 backdrop-blur-sm">
                    <div className="bg-surface border border-border rounded-2xl shadow-2xl px-10 py-4">
                        <QuizLoader label="Saving your quiz and generating access code..." />
                    </div>
                </div>
            )}
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 w-full px-6 sm:px-10 py-10">
                    <Link
                        href="/admin/quizzes"
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mb-6"
                    >
                        <ArrowLeft size={16} />
                        Back to Quizzes
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 mb-8"
                    >
                        <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                            Quiz Builder
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight">Create a New Quiz</h1>
                        <p className="text-fg-muted text-sm mt-2">
                            A unique access code is auto-generated once you save. Quizzes start as drafts until you publish them.
                        </p>
                    </motion.div>

                    {!loadingGroups && groups.length === 0 ? (
                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-10 text-center">
                            <Users size={36} className="mx-auto text-accent mb-3" />
                            <h2 className="text-lg font-semibold">Create a group first</h2>
                            <p className="text-sm text-fg-muted mt-1 mb-5">
                                Every quiz must be assigned to a group of students.
                            </p>
                            <Link
                                href="/admin/groups"
                                className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-2.5 px-5 hover:opacity-90 transition"
                            >
                                Go to Groups
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            {/* Quiz Settings */}
                            <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 space-y-5">
                                <h2 className="text-lg font-bold">Assessment Settings</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label htmlFor="quiz-title" className="block text-sm font-medium mb-1.5">
                                            Quiz Title
                                        </label>
                                        <input
                                            id="quiz-title"
                                            type="text"
                                            placeholder="e.g. Assessment – Test 01"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label htmlFor="quiz-desc" className="block text-sm font-medium mb-1.5">
                                            Description (optional)
                                        </label>
                                        <textarea
                                            id="quiz-desc"
                                            rows={2}
                                            placeholder="Instructions or syllabus covered..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition resize-none"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="quiz-group" className="block text-sm font-medium mb-1.5">
                                            Assign to Group
                                        </label>
                                        <select
                                            id="quiz-group"
                                            value={group}
                                            onChange={(e) => setGroup(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        >
                                            {groups.map((g) => (
                                                <option key={g._id} value={g._id}>
                                                    {g.name} ({g.members?.length || 0} members)
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="quiz-deadline" className="block text-sm font-medium mb-1.5">
                                            Submission Deadline
                                        </label>
                                        <input
                                            id="quiz-deadline"
                                            type="datetime-local"
                                            value={deadline}
                                            onChange={(e) => setDeadline(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="quiz-duration" className="block text-sm font-medium mb-1.5">
                                            Timer Duration (minutes)
                                        </label>
                                        <input
                                            id="quiz-duration"
                                            type="number"
                                            min={1}
                                            value={durationMinutes}
                                            onChange={(e) => setDurationMinutes(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="quiz-switches" className="block text-sm font-medium mb-1.5">
                                            Tab Switch Limit (Disqualify at)
                                        </label>
                                        <input
                                            id="quiz-switches"
                                            type="number"
                                            min={1}
                                            value={maxTabSwitches}
                                            onChange={(e) => setMaxTabSwitches(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        />
                                    </div>
                                </div>

                                <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
                                    <input
                                        type="checkbox"
                                        checked={showResults}
                                        onChange={(e) => setShowResults(e.target.checked)}
                                        className="w-4 h-4 accent-[#eab308]"
                                    />
                                    <span className="text-sm font-medium">
                                        Allow students to view their score immediately after submission
                                    </span>
                                </label>

                                {/* Marks Allocation Mode */}
                                <div className="pt-4 border-t border-border space-y-3">
                                    <p className="text-sm font-semibold">Question Marks Mode</p>

                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleMarksModeChange('all')}
                                            className={`flex-1 rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                                                marksMode === 'all'
                                                    ? 'border-primary bg-primary/20 text-fg font-semibold'
                                                    : 'border-border bg-bg/60 text-fg-muted hover:text-fg'
                                            }`}
                                        >
                                            Set same marks for all questions
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleMarksModeChange('manual')}
                                            className={`flex-1 rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                                                marksMode === 'manual'
                                                    ? 'border-primary bg-primary/20 text-fg font-semibold'
                                                    : 'border-border bg-bg/60 text-fg-muted hover:text-fg'
                                            }`}
                                        >
                                            Set manually for each question
                                        </button>
                                    </div>

                                    {marksMode === 'all' && (
                                        <div className="flex items-center gap-3 pt-1">
                                            <label htmlFor="global-marks" className="text-sm font-medium text-fg-muted">
                                                Marks for every question:
                                            </label>
                                            <input
                                                id="global-marks"
                                                type="number"
                                                min={1}
                                                value={globalMarks}
                                                onChange={(e) => handleGlobalMarksChange(e.target.value)}
                                                className="w-24 rounded-lg border border-border bg-bg px-3 py-2 text-sm font-bold text-fg text-center outline-none focus:ring-2 focus:ring-primary/50"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Questions List */}
                            <div className="space-y-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold">
                                        Questions ({questions.length})
                                    </h2>
                                    <span className="text-sm text-fg-muted">
                                        Total Marks:{' '}
                                        <strong className="text-fg">
                                            {marksMode === 'all'
                                                ? questions.length * (Number(globalMarks) || 0)
                                                : questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0)}
                                        </strong>
                                    </span>
                                </div>

                                {questions.map((question, qIndex) => (
                                    <motion.div
                                        key={qIndex}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.25 }}
                                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-lg p-6 space-y-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="text-sm font-bold text-accent">
                                                    Question {qIndex + 1}
                                                </span>

                                                {/* Question Type Switch */}
                                                <div className="inline-flex rounded-lg border border-border bg-bg p-0.5 text-xs font-semibold">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuestion(qIndex, 'type', 'mcq')}
                                                        className={`px-3 py-1 rounded-md transition cursor-pointer ${
                                                            question.type !== 'numeric'
                                                                ? 'bg-primary text-[#2b1d12]'
                                                                : 'text-fg-muted hover:text-fg'
                                                        }`}
                                                    >
                                                        MCQ
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuestion(qIndex, 'type', 'numeric')}
                                                        className={`px-3 py-1 rounded-md transition cursor-pointer ${
                                                            question.type === 'numeric'
                                                                ? 'bg-primary text-[#2b1d12]'
                                                                : 'text-fg-muted hover:text-fg'
                                                        }`}
                                                    >
                                                        Numeric
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {marksMode === 'all' ? (
                                                    <span className="rounded-full bg-primary/20 text-accent px-3 py-1 text-xs font-semibold">
                                                        {Number(globalMarks) || 1}{' '}
                                                        {(Number(globalMarks) || 1) === 1 ? 'mark' : 'marks'} (all)
                                                    </span>
                                                ) : (
                                                    <label className="flex items-center gap-2 text-xs text-fg-muted">
                                                        Marks
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={question.marks}
                                                            onChange={(e) =>
                                                                updateQuestion(qIndex, 'marks', e.target.value)
                                                            }
                                                            className="w-16 rounded-md border border-border bg-bg px-2 py-1 text-sm text-fg text-center outline-none focus:ring-2 focus:ring-primary/50"
                                                        />
                                                    </label>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => removeQuestion(qIndex)}
                                                    disabled={questions.length <= 1}
                                                    aria-label={`Remove question ${qIndex + 1}`}
                                                    className="p-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/20 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>

                                        <textarea
                                            rows={4}
                                            placeholder="Type your question here..."
                                            value={question.text}
                                            onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition resize-y font-sans leading-relaxed"
                                        />

                                        {question.type === 'numeric' ? (
                                            <div className="rounded-xl border border-border bg-bg/60 p-4 space-y-3">
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                                                        Accepted Answer
                                                    </span>

                                                    <div className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs font-semibold">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuestion(qIndex, 'numericMode', 'exact')
                                                            }
                                                            className={`px-3 py-1 rounded-md transition cursor-pointer ${
                                                                question.numericMode !== 'range'
                                                                    ? 'bg-primary text-[#2b1d12]'
                                                                    : 'text-fg-muted hover:text-fg'
                                                            }`}
                                                        >
                                                            Exact Value
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuestion(qIndex, 'numericMode', 'range')
                                                            }
                                                            className={`px-3 py-1 rounded-md transition cursor-pointer ${
                                                                question.numericMode === 'range'
                                                                    ? 'bg-primary text-[#2b1d12]'
                                                                    : 'text-fg-muted hover:text-fg'
                                                            }`}
                                                        >
                                                            Range (Min – Max)
                                                        </button>
                                                    </div>
                                                </div>

                                                {question.numericMode === 'range' ? (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                                                        <div>
                                                            <label
                                                                htmlFor={`numeric-min-${qIndex}`}
                                                                className="block text-xs font-medium text-fg-muted mb-1"
                                                            >
                                                                Minimum Value
                                                            </label>
                                                            <input
                                                                id={`numeric-min-${qIndex}`}
                                                                type="number"
                                                                step="any"
                                                                placeholder="e.g. 3.97"
                                                                value={question.numericMin}
                                                                onChange={(e) =>
                                                                    updateQuestion(qIndex, 'numericMin', e.target.value)
                                                                }
                                                                required
                                                                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-fg placeholder:text-fg-muted placeholder:font-normal outline-none focus:ring-2 focus:ring-primary/50 transition"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label
                                                                htmlFor={`numeric-max-${qIndex}`}
                                                                className="block text-xs font-medium text-fg-muted mb-1"
                                                            >
                                                                Maximum Value
                                                            </label>
                                                            <input
                                                                id={`numeric-max-${qIndex}`}
                                                                type="number"
                                                                step="any"
                                                                placeholder="e.g. 4.01"
                                                                value={question.numericMax}
                                                                onChange={(e) =>
                                                                    updateQuestion(qIndex, 'numericMax', e.target.value)
                                                                }
                                                                required
                                                                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-fg placeholder:text-fg-muted placeholder:font-normal outline-none focus:ring-2 focus:ring-primary/50 transition"
                                                            />
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <input
                                                        id={`numeric-answer-${qIndex}`}
                                                        type="number"
                                                        step="any"
                                                        placeholder="Enter exact numerical value"
                                                        value={question.correctNumber}
                                                        onChange={(e) =>
                                                            updateQuestion(qIndex, 'correctNumber', e.target.value)
                                                        }
                                                        required
                                                        className="w-full sm:w-72 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-fg placeholder:text-fg-muted placeholder:font-normal outline-none focus:ring-2 focus:ring-primary/50 transition"
                                                    />
                                                )}
                                            </div>
                                        ) : (
                                        <div className="space-y-2.5">
                                            <p className="text-xs text-fg-muted">
                                                Select the radio button next to the <strong className="text-fg">correct answer</strong>:
                                            </p>

                                            {question.options.map((opt, optIndex) => {
                                                const isCorrect = question.correctIndex === optIndex;
                                                return (
                                                    <div key={optIndex} className="flex items-center gap-2.5">
                                                        <input
                                                            type="radio"
                                                            name={`correct-${qIndex}`}
                                                            checked={isCorrect}
                                                            onChange={() =>
                                                                updateQuestion(qIndex, 'correctIndex', optIndex)
                                                            }
                                                            aria-label={`Mark option ${optIndex + 1} as correct`}
                                                            className="w-4 h-4 accent-[#eab308] shrink-0 cursor-pointer"
                                                        />
                                                        <input
                                                            type="text"
                                                            placeholder={`Option ${optIndex + 1}`}
                                                            value={opt}
                                                            onChange={(e) =>
                                                                updateOption(qIndex, optIndex, e.target.value)
                                                            }
                                                            required
                                                            className={`flex-1 rounded-lg border px-3.5 py-2 text-sm bg-bg text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition ${
                                                                isCorrect ? 'border-primary ring-1 ring-primary/40' : 'border-border'
                                                            }`}
                                                        />
                                                        {question.options.length > 2 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => removeOption(qIndex, optIndex)}
                                                                aria-label={`Remove option ${optIndex + 1}`}
                                                                className="p-1.5 rounded-md text-fg-muted hover:text-red-600 transition cursor-pointer"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                            <button
                                                type="button"
                                                onClick={() => addOption(qIndex)}
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline pt-1 cursor-pointer"
                                            >
                                                <Plus size={14} />
                                                Add Option
                                            </button>
                                        </div>
                                        )}
                                    </motion.div>
                                ))}

                                <button
                                    type="button"
                                    onClick={addQuestion}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-surface/60 py-3.5 text-sm font-semibold text-accent hover:border-primary hover:bg-surface transition cursor-pointer"
                                >
                                    <Plus size={18} />
                                    Add Another Question
                                </button>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
                                <Link
                                    href="/admin/quizzes"
                                    className="px-6 py-3 rounded-xl border border-border bg-surface/80 text-center text-sm font-semibold text-fg hover:bg-surface transition"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-primary text-[#2b1d12] text-sm font-semibold hover:opacity-90 transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <CheckCircle2 size={18} />
                                    {submitting ? 'Creating Quiz...' : 'Save Quiz as Draft'}
                                </button>
                            </div>
                        </form>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}
