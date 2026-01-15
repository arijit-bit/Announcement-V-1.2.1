"use client"
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User, Loader2, MessageSquare, ChevronDown, ChevronUp, Trash2, Calendar, Link as LinkIcon } from 'lucide-react';

const AnnouncementForm = () => {
    // State for form fields
    const [formData, setFormData] = useState({
        title: '',
        body: '',
        section: '',
        subject: '', // Course ID
        deadline: '',
        link: ''
    });

    const [sections, setSections] = useState([]);
    const [courses, setCourses] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingSections, setLoadingSections] = useState(true);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [facultyName, setFacultyName] = useState('');
    const [loggingOut, setLoggingOut] = useState(false);

    // Message log state
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(true);
    const [showMessageLog, setShowMessageLog] = useState(false);
    const [expandedMessage, setExpandedMessage] = useState(null);

    const router = useRouter();

    // Handle logout
    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/');
        } catch (err) {
            console.error('Logout failed:', err);
            setLoggingOut(false);
        }
    };

    // Fetch faculty's assigned sections on mount
    useEffect(() => {
        const fetchSections = async () => {
            try {
                const res = await fetch('/api/faculty/sections');
                if (res.ok) {
                    const data = await res.json();
                    setSections(data.sections || []);
                    setFacultyName(data.name || '');
                    // Set first section as default if available
                    if (data.sections && data.sections.length > 0) {
                        setFormData(prev => ({ ...prev, section: data.sections[0] }));
                    }
                } else {
                    setError('Failed to load sections');
                }
            } catch (err) {
                setError('Error connecting to server');
            } finally {
                setLoadingSections(false);
            }
        };

        const fetchCourses = async () => {
            try {
                const res = await fetch('/api/faculty/courses');
                if (res.ok) {
                    const data = await res.json();
                    setCourses(data.courses || []);
                    // Set first course as default if available
                    if (data.courses && data.courses.length > 0) {
                        setFormData(prev => ({ ...prev, subject: data.courses[0]._id }));
                    }
                } else {
                    setError('Failed to load courses');
                }
            } catch (err) {
                setError('Error connecting to server');
            } finally {
                setLoadingCourses(false);
            }
        };

        const fetchMessages = async () => {
            try {
                const res = await fetch('/api/messages/faculty');
                if (res.ok) {
                    const data = await res.json();
                    setMessages(data.messages || []);
                }
            } catch (err) {
                console.error('Error fetching messages:', err);
            } finally {
                setLoadingMessages(false);
            }
        };

        fetchSections();
        fetchCourses();
        fetchMessages();
    }, []);

    // Function to refresh messages after posting
    const refreshMessages = async () => {
        try {
            const res = await fetch('/api/messages/faculty');
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (err) {
            console.error('Error refreshing messages:', err);
        }
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (error) setError('');
        if (success) setSuccess(false);
    };

    // Generate unique ID for message
    const generateId = () => {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccess(false);
        setError('');

        // Basic Validation
        if (!formData.title.trim() || !formData.body.trim()) {
            setError('Title and Body are required.');
            return;
        }

        if (!formData.section) {
            setError('Please select a section.');
            return;
        }

        if (!formData.subject) {
            setError('Please select a course/subject.');
            return;
        }

        setLoading(true);

        try {
            // Build the message content
            let messageContent = `**${formData.title}**\n\n${formData.body}`;
            if (formData.deadline) {
                messageContent += `\n\n📅 Deadline: ${formData.deadline}`;
            }
            if (formData.link) {
                messageContent += `\n\n🔗 Link: ${formData.link}`;
            }

            const response = await fetch('/api/messages/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    _id: generateId(),
                    section: formData.section,
                    subject: formData.subject,
                    message: messageContent
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                // Refresh message log
                refreshMessages();
                // Reset form
                setFormData(prev => ({
                    title: '',
                    body: '',
                    section: prev.section, // Keep selected section
                    subject: prev.subject, // Keep selected course
                    deadline: '',
                    link: ''
                }));
            } else {
                setError(data.message || 'Failed to create announcement');
            }
        } catch (err) {
            setError('Error connecting to server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='bg-gradient-to-br from-slate-700 via-white to-slate-700 bg-fixed min-h-screen w-full overflow-y-auto py-4 px-4'>
            {/* Header with faculty name and logout */}
            <div className="max-w-lg mx-auto mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-gray-100">
                    {/* Faculty info */}
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-100 rounded-full">
                            <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Welcome back,</p>
                            <p className="text-base sm:text-lg font-semibold text-gray-800">{facultyName || 'Faculty'}</p>
                        </div>
                    </div>

                    {/* Logout button */}
                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-lg text-gray-700 hover:text-red-600 font-medium transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                        {loggingOut ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <LogOut className="w-4 h-4" />
                        )}
                        <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
                    </button>
                </div>
            </div>

            <div className="max-w-lg mx-auto p-6 bg-white rounded-lg shadow-md border border-gray-200">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Create Announcement</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Section Selector (Required) */}
                    <div>
                        <label htmlFor="section" className="block text-sm font-medium text-gray-700 mb-1">
                            Section <span className="text-red-500">*</span>
                        </label>
                        {loadingSections ? (
                            <div className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                                Loading sections...
                            </div>
                        ) : sections.length > 0 ? (
                            <select
                                id="section"
                                name="section"
                                value={formData.section}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                                required
                            >
                                {sections.map((sec) => (
                                    <option key={sec} value={sec}>
                                        {sec}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <div className="w-full px-4 py-2 border border-red-300 rounded-md bg-red-50 text-red-600">
                                No sections assigned to you
                            </div>
                        )}
                    </div>

                    {/* Course/Subject Selector (Required) */}
                    <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                            Course/Subject <span className="text-red-500">*</span>
                        </label>
                        {loadingCourses ? (
                            <div className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                                Loading courses...
                            </div>
                        ) : courses.length > 0 ? (
                            <select
                                id="subject"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                                required
                            >
                                {courses.map((course) => (
                                    <option key={course._id} value={course._id}>
                                        {course._id} - {course.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <div className="w-full px-4 py-2 border border-red-300 rounded-md bg-red-50 text-red-600">
                                No courses assigned to you
                            </div>
                        )}
                    </div>

                    {/* Title Input (Required) */}
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter announcement title"
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            required
                        />
                    </div>

                    {/* Body Textarea (Required) */}
                    <div>
                        <label htmlFor="body" className="block text-sm font-medium text-gray-700 mb-1">
                            Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="body"
                            name="body"
                            rows="4"
                            value={formData.body}
                            onChange={handleChange}
                            placeholder="Enter your announcement message..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                            required
                        />
                    </div>

                    {/* Deadline Input (Optional) */}
                    <div>
                        <div className="flex justify-between">
                            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
                                Deadline
                            </label>
                            <span className="text-xs text-gray-400">Optional</span>
                        </div>
                        <input
                            type="date"
                            id="deadline"
                            name="deadline"
                            value={formData.deadline}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-700"
                        />
                    </div>

                    {/* Link Input (Optional) */}
                    <div>
                        <div className="flex justify-between">
                            <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-1">
                                Link
                            </label>
                            <span className="text-xs text-gray-400">Optional</span>
                        </div>
                        <input
                            type="url"
                            id="link"
                            name="link"
                            value={formData.link}
                            onChange={handleChange}
                            placeholder="https://example.com"
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm">
                            ✅ Announcement posted successfully!
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading || sections.length === 0 || courses.length === 0}
                        className={`w-full font-semibold py-2 px-4 rounded-md transition duration-300 ease-in-out transform 
                            ${loading || sections.length === 0 || courses.length === 0
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-slate-950 hover:bg-blue-700 hover:cursor-pointer hover:scale-[1.02]'
                            } text-white`}
                    >
                        {loading ? 'Posting...' : 'Post Announcement'}
                    </button>
                </form>
            </div>

            {/* Message Log Section */}
            <div className="max-w-lg mx-auto mt-6">
                <button
                    onClick={() => setShowMessageLog(!showMessageLog)}
                    className="w-full flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-gray-100 hover:bg-white transition-all"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-full">
                            <MessageSquare className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="text-left">
                            <p className="font-semibold text-gray-800">Previous Announcements</p>
                            <p className="text-sm text-gray-500">
                                {loadingMessages ? 'Loading...' : `${messages.length} message${messages.length !== 1 ? 's' : ''}`}
                            </p>
                        </div>
                    </div>
                    {showMessageLog ? (
                        <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                        <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                </button>

                {/* Message List */}
                {showMessageLog && (
                    <div className="mt-3 space-y-3">
                        {loadingMessages ? (
                            <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 text-center">
                                <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-500" />
                                <p className="text-sm text-gray-500 mt-2">Loading messages...</p>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 text-center">
                                <p className="text-gray-500">No announcements yet</p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <div
                                    key={msg._id}
                                    className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                                >
                                    {/* Message Header */}
                                    <button
                                        onClick={() => setExpandedMessage(expandedMessage === msg._id ? null : msg._id)}
                                        className="w-full p-4 flex items-start justify-between hover:bg-gray-50 transition-colors text-left"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-xs font-medium px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                                                    {msg.section}
                                                </span>
                                                <span className="text-xs font-medium px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full truncate max-w-[150px]">
                                                    {msg.courseName}
                                                </span>
                                            </div>
                                            <p className="font-medium text-gray-800 mt-2 line-clamp-1">
                                                {msg.message.split('\n')[0].replace(/\*\*/g, '')}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {new Date(msg.timestamp).toLocaleDateString('en-IN', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                        {expandedMessage === msg._id ? (
                                            <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                        )}
                                    </button>

                                    {/* Expanded Message Content */}
                                    {expandedMessage === msg._id && (
                                        <div className="px-4 pb-4 pt-0 border-t border-gray-100">
                                            <div className="bg-gray-50 rounded-lg p-3 mt-3">
                                                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                                                    {msg.message.replace(/\*\*/g, '')}
                                                </pre>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnnouncementForm;