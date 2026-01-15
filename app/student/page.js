'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { ArrowRight, X, BookOpen, Bell, Calendar, Link as LinkIcon, Loader2, CheckSquare, Circle, CheckCircle2, LogOut, User } from "lucide-react";



// Helper to format date
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Helper to get greeting based on time of day
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    return 'Good Afternoon';
  } else {
    return 'Good Evening';
  }
};

// Helper to calculate days left until deadline
const getDaysLeft = (deadlineString) => {
  if (!deadlineString) return null;

  // Try parsing the deadline string (formats like "10 Jan 2026", "2026-01-10", etc.)
  const deadline = new Date(deadlineString);
  if (isNaN(deadline.getTime())) return null;

  const now = new Date();
  // Reset time parts for accurate day calculation
  now.setHours(0, 0, 0, 0);
  deadline.setHours(0, 0, 0, 0);

  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
};

// Helper to parse announcement message content
const parseAnnouncementContent = (message) => {
  // Messages are formatted like: **Title**\n\nBody\n\n📅 Deadline: ...\n🔗 Link: ...
  const lines = message.split('\n');
  let title = '';
  let body = '';
  let deadline = '';
  let link = '';

  for (const line of lines) {
    if (line.startsWith('**') && line.endsWith('**')) {
      title = line.replace(/\*\*/g, '');
    } else if (line.startsWith('📅 Deadline:')) {
      deadline = line.replace('📅 Deadline:', '').trim();
    } else if (line.startsWith('🔗 Link:')) {
      link = line.replace('🔗 Link:', '').trim();
    } else if (line.trim() && !title) {
      title = line;
    } else if (line.trim()) {
      body += line + ' ';
    }
  }

  return { title: title || 'Announcement', body: body.trim(), deadline, link };
};

// LocalStorage key for read announcements
const READ_ANNOUNCEMENTS_KEY = 'student_read_announcements';

// Helper to get read announcements from localStorage
const getReadAnnouncements = () => {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem(READ_ANNOUNCEMENTS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

// Helper to save read announcements to localStorage
const saveReadAnnouncements = (readMap) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(READ_ANNOUNCEMENTS_KEY, JSON.stringify(readMap));
  } catch {
    // Ignore storage errors
  }
};

const Page = () => {
  const router = useRouter();

  // State to hold the currently selected course object (or null if nothing is selected)
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Announcements state
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState('');
  const [studentSection, setStudentSection] = useState('');
  const [studentName, setStudentName] = useState('');

  // Read announcements state (persisted in localStorage)
  const [readAnnouncements, setReadAnnouncements] = useState({});

  // Courses state
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [coursesError, setCoursesError] = useState('');

  // Logout state
  const [loggingOut, setLoggingOut] = useState(false);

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

  // Load read state from localStorage on mount
  useEffect(() => {
    setReadAnnouncements(getReadAnnouncements());
  }, []);

  // Toggle read/unread status for an announcement
  const toggleReadStatus = useCallback((announcementId) => {
    setReadAnnouncements((prev) => {
      const updated = { ...prev };
      if (updated[announcementId]) {
        delete updated[announcementId];
      } else {
        updated[announcementId] = true;
      }
      saveReadAnnouncements(updated);
      return updated;
    });
  }, []);

  // Get unread count for a specific course
  const getUnreadCountForCourse = useCallback((courseId) => {
    return announcements.filter((ann) => {
      if (ann.subject !== courseId) return false;
      if (readAnnouncements[ann._id]) return false;
      // If deadline exists and is expired, don't count
      const parsed = parseAnnouncementContent(ann.message);
      if (parsed.deadline) {
        const daysLeft = getDaysLeft(parsed.deadline);
        if (daysLeft !== null && daysLeft < 0) return false;
      }
      return true;
    }).length;
  }, [announcements, readAnnouncements]);

  // Filter and sort announcements for a course (unread first, hide expired)
  const getFilteredAnnouncements = useCallback((courseId) => {
    return announcements
      .filter((ann) => {
        if (ann.subject !== courseId) return false;
        // Hide expired announcements
        const parsed = parseAnnouncementContent(ann.message);
        if (parsed.deadline) {
          const daysLeft = getDaysLeft(parsed.deadline);
          if (daysLeft !== null && daysLeft < 0) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aRead = !!readAnnouncements[a._id];
        const bRead = !!readAnnouncements[b._id];
        // Unread first
        if (aRead !== bRead) return aRead ? 1 : -1;
        // Then by timestamp (newest first)
        return new Date(b.timestamp) - new Date(a.timestamp);
      });
  }, [announcements, readAnnouncements]);

  // Fetch announcements on mount
  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await fetch('/api/messages/student');
        const data = await res.json();

        if (res.ok) {
          setAnnouncements(data.messages || []);
          setStudentSection(data.section || '');
          setStudentName(data.name || '');
        } else {
          setAnnouncementsError(data.message || 'Failed to load announcements');
        }
      } catch (err) {
        setAnnouncementsError('Error connecting to server');
      } finally {
        setLoadingAnnouncements(false);
      }
    };

    fetchAnnouncements();

    // Fetch courses
    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/courses');
        const data = await res.json();

        if (res.ok) {
          setCourses(data.courses || []);
        } else {
          setCoursesError(data.message || 'Failed to load courses');
        }
      } catch (err) {
        setCoursesError('Error connecting to server');
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCourses();
  }, []);

  // Function to open the modal and set the specific course data
  const handleOpenCourse = (courseId) => {
    const course = courses.find((item) => item._id === courseId);
    if (course) {
      setSelectedCourse(course);
    }
  };

  // Function to close the modal
  const handleCloseModal = () => {
    setSelectedCourse(null);
  };

  return (
    <>
      {/* --- BACKGROUND LAYERS --- */}
      <div className="fixed inset-0 z-[-2]">
        <img
          src="bg2.webp"
          className="w-full h-full object-cover"
          alt="Background"
        />
      </div>
      <div className="fixed inset-0 z-[-1] bg-white/5 backdrop-blur-[10px]" />


      {/* --- MODAL (Overlay) --- */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative bg-white/95 sm:bg-white/90 backdrop-blur-xl rounded-t-3xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 w-full sm:max-w-2xl border border-white/50 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">

            {/* Close Button */}
            <button
              onClick={handleCloseModal}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2.5 sm:p-2 rounded-full bg-gray-100/80 sm:bg-transparent hover:bg-gray-200/50 transition-colors"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
            </button>

            {/* Drag Handle for mobile */}
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden" />

            {/* Modal Header */}
            <div className="mb-4 sm:mb-6 pr-8">
              <div className="text-xs sm:text-sm font-bold text-indigo-600 uppercase tracking-wide">
                {selectedCourse._id}
              </div>
              <h2 className="text-xl sm:text-3xl font-bold text-gray-900 mt-1 leading-tight">
                {selectedCourse.name}
              </h2>
            </div>

            {/* Modal Content Area */}
            <div className="bg-white/50 rounded-xl p-4 sm:p-6 border border-white/60 shadow-inner min-h-[150px] sm:min-h-[200px]">
              <div className="flex items-center gap-2 mb-3 sm:mb-4 text-gray-700">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-semibold text-sm sm:text-base">Course Details</span>
              </div>

              <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm">
                <p><span className="font-medium text-gray-900">Department:</span> {selectedCourse.department}</p>
                <p><span className="font-medium text-gray-900">Type:</span> {selectedCourse.type}</p>
              </div>

              {/* Course Tasks/Announcements - Todo List Style */}
              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between mb-3 sm:mb-4 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-gray-700">
                    <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                    <span className="font-semibold text-sm sm:text-base">Tasks & Announcements</span>
                  </div>
                  {(() => {
                    const filtered = getFilteredAnnouncements(selectedCourse._id);
                    const unreadCount = getUnreadCountForCourse(selectedCourse._id);
                    return filtered.length > 0 && (
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        {unreadCount > 0 && (
                          <span className="text-[10px] sm:text-xs bg-red-100 text-red-700 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                            {unreadCount} unread
                          </span>
                        )}
                        <span className="text-[10px] sm:text-xs bg-indigo-100 text-indigo-700 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                          {filtered.length} items
                        </span>
                      </div>
                    );
                  })()}
                </div>

                {loadingAnnouncements ? (
                  <div className="flex items-center justify-center py-4 sm:py-6">
                    <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-indigo-600" />
                    <span className="ml-2 text-gray-500 text-sm">Loading tasks...</span>
                  </div>
                ) : getFilteredAnnouncements(selectedCourse._id).length > 0 ? (
                  <ul className="space-y-2 max-h-[50vh] sm:max-h-80 overflow-y-auto pr-1 sm:pr-2">
                    {getFilteredAnnouncements(selectedCourse._id).map((ann, idx) => {
                      const parsed = parseAnnouncementContent(ann.message);
                      const isRead = !!readAnnouncements[ann._id];
                      const daysLeft = parsed.deadline ? getDaysLeft(parsed.deadline) : null;

                      return (
                        <li
                          key={ann._id || idx}
                          className={`flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg border transition-all group ${isRead
                            ? 'bg-gray-50/80 border-gray-100 opacity-60'
                            : 'bg-white/80 border-gray-100 hover:bg-white hover:shadow-sm'
                            }`}
                        >
                          {/* Todo checkbox circle - clickable to mark as done */}
                          <button
                            onClick={() => toggleReadStatus(ann._id)}
                            className="mt-0.5 flex-shrink-0 focus:outline-none hover:scale-110 transition-transform p-1 -m-1"
                            title={isRead ? "Mark as unread" : "Mark as done"}
                          >
                            {isRead ? (
                              <CheckCircle2 className="w-5 h-5 sm:w-5 sm:h-5 text-green-500" />
                            ) : (
                              <Circle className="w-5 h-5 sm:w-5 sm:h-5 text-gray-300 group-hover:text-indigo-400 transition-colors" />
                            )}
                          </button>

                          {/* Task content */}
                          <div className="flex-1 min-w-0">
                            <h4 className={`font-medium leading-tight text-sm sm:text-base ${isRead ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                              {parsed.title}
                            </h4>
                            {parsed.body && (
                              <p className={`text-xs sm:text-sm mt-1 line-clamp-2 ${isRead ? 'text-gray-400' : 'text-gray-500'}`}>
                                {parsed.body}
                              </p>
                            )}

                            {/* Meta info */}
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 mt-2">
                              <span className="text-[10px] sm:text-xs text-gray-400">
                                {formatDate(ann.timestamp)}
                              </span>

                              {/* Days left badge */}
                              {daysLeft !== null && (
                                <span className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded flex items-center gap-0.5 sm:gap-1 font-medium ${daysLeft === 0
                                  ? 'bg-red-100 text-red-700'
                                  : daysLeft <= 3
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-green-100 text-green-700'
                                  }`}>
                                  <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                  {daysLeft === 0 ? 'Due today!' : daysLeft === 1 ? '1 day left' : `${daysLeft} days left`}
                                </span>
                              )}

                              {/* Deadline date - hide on mobile if days left is showing */}
                              {parsed.deadline && (
                                <span className={`text-[10px] sm:text-xs bg-amber-50 text-amber-700 px-1.5 sm:px-2 py-0.5 rounded flex items-center gap-0.5 sm:gap-1 ${daysLeft !== null ? 'hidden sm:flex' : ''}`}>
                                  <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                  {parsed.deadline}
                                </span>
                              )}
                              {parsed.link && (
                                <a
                                  href={parsed.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] sm:text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 sm:gap-1"
                                >
                                  <LinkIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                  Link
                                </a>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="text-center py-6 sm:py-8">
                    <CheckSquare className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-gray-200 mb-2" />
                    <p className="text-gray-400 text-xs sm:text-sm">No tasks or announcements yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}


      {/* --- MAIN CONTENT --- */}
      <div className="min-h-screen bg-transparent p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header with greeting, name and logout */}
          <header className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Left side - Greeting and info */}
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 tracking-tight">{getGreeting()}</h1>
                <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                  {studentName && (
                    <div className="flex items-center gap-1.5 text-base sm:text-lg text-gray-700 font-semibold">
                      <User className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                      <span>{studentName}</span>
                    </div>
                  )}
                  <span className="hidden sm:inline text-gray-400">•</span>
                  <p className="text-sm sm:text-base text-gray-500 font-medium">Section: {studentSection || 'Loading...'}</p>
                </div>
              </div>

              {/* Right side - Logout button */}
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center justify-center gap-2 px-4 py-2.5 sm:px-5 sm:py-2.5 bg-white/60 hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-xl text-gray-700 hover:text-red-600 font-medium transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loggingOut ? (
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
                <span className="text-sm sm:text-base">{loggingOut ? 'Logging out...' : 'Logout'}</span>
              </button>
            </div>
          </header>


          {/* --- COURSES SECTION --- */}
          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Courses</h2>

            {loadingCourses ? (
              <div className="flex items-center justify-center py-12 bg-white/40 backdrop-blur-md rounded-2xl border border-white/40">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                <span className="ml-3 text-gray-600 font-medium">Loading courses...</span>
              </div>
            ) : coursesError ? (
              <div className="p-6 bg-red-50/80 backdrop-blur-md rounded-2xl border border-red-200 text-red-700">
                <p className="font-medium">{coursesError}</p>
              </div>
            ) : courses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (

                  // Enhanced Card UI
                  <div
                    key={course._id}
                    onClick={() => handleOpenCourse(course._id)}
                    className="group relative flex flex-col bg-white/40 backdrop-blur-md border border-white/40 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/60 cursor-pointer"
                  >
                    {/* Notification Badge */}
                    {(() => {
                      const unreadCount = getUnreadCountForCourse(course._id);
                      return unreadCount > 0 && (
                        <div className="absolute top-3 right-3 z-10">
                          <span className="flex items-center justify-center min-w-[22px] h-[22px] px-1.5 bg-red-500 text-white text-xs font-bold rounded-full shadow-lg animate-pulse">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        </div>
                      );
                    })()}

                    <div className="p-6 flex-grow">
                      <div className="text-xs font-bold text-indigo-700 bg-indigo-100/50 inline-block px-2 py-1 rounded mb-3 uppercase tracking-wide">
                        {course._id}
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 leading-tight">
                        {course.name}
                      </h2>

                      <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 font-medium">Department</span>
                          <span className="text-gray-900 font-semibold">{course.department}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 font-medium">Type</span>
                          <span className="text-gray-900 font-semibold">{course.type}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Button Area */}
                    <div className="p-4 pt-0 mt-auto">
                      <div className="w-full bg-indigo-600 text-white shadow-md transition-all duration-300 group-hover:shadow-indigo-500/25 flex items-center justify-center gap-2 py-2 rounded-md font-medium">
                        Open Course
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>

                ))}
              </div>
            ) : (
              <div className="p-8 bg-white/40 backdrop-blur-md rounded-2xl border border-white/40 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 font-medium">No courses assigned yet</p>
                <p className="text-sm text-gray-400 mt-1">Please contact your administrator.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default Page;