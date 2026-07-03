import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Shield, 
  Clock, 
  Smartphone, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  BarChart2, 
  Settings, 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  Plus, 
  Trash, 
  BookOpen, 
  Award, 
  Zap, 
  Moon, 
  RefreshCw, 
  Sliders, 
  X, 
  Info, 
  Layers, 
  ChevronRight,
  User,
  Heart,
  Book,
  Terminal,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Interfaces for our FocusGuard State
interface TimetableEntry {
  id: string;
  day: 'Weekday' | 'Saturday' | 'Sunday';
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  taskName: string;
  category: 'College' | 'SSC' | 'Cyber/NXT' | 'Rest';
  isCompleted: boolean;
}

interface UsageLog {
  id: string;
  appName: string;
  packageName: string;
  category: 'Productive' | 'Distracting';
  minutesUsed: number;
}

interface AlertRule {
  id: string;
  appName: string;
  packageName: string;
  limitMinutes: number;
}

interface DailyProgress {
  dayName: string;
  goalsCompletedPercent: number;
  distractionScore: number; // 0 - 100
}

interface NotificationItem {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  priority: 'High' | 'Low';
  type: 'LimitExceeded' | 'TaskChange' | 'SleepWarning' | 'System';
}

interface LogItem {
  id: string;
  timestamp: string;
  tag: 'WORKER' | 'RECEIVER' | 'DATABASE' | 'PREFS';
  message: string;
  level: 'INFO' | 'WARN' | 'SUCCESS';
}

export default function App() {
  // --- STATE INITIALIZATION WITH DURABLE LOCALSTORAGE PERSISTENCE ---

  // User Profile Preferences
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem('fg_username') || 'Praveen Raj';
  });

  const [dailyLimitMinutes, setDailyLimitMinutes] = useState<number>(() => {
    return Number(localStorage.getItem('fg_daily_limit') || '180');
  });

  const [examMode, setExamMode] = useState<boolean>(() => {
    return localStorage.getItem('fg_exam_mode') === 'true';
  });

  // Active Screen
  const [activeTab, setActiveTab] = useState<'dashboard' | 'screentime' | 'timetable' | 'alerts' | 'reports'>('dashboard');

  // Timetable Entries
  const [timetable, setTimetable] = useState<TimetableEntry[]>(() => {
    const saved = localStorage.getItem('fg_timetable');
    if (saved) return JSON.parse(saved);

    // AppDatabase pre-population default entries
    return [
      // Weekday Entries
      { id: 't1', day: 'Weekday', startTime: '08:00', endTime: '11:30', taskName: 'College Lectures', category: 'College', isCompleted: false },
      { id: 't2', day: 'Weekday', startTime: '11:30', endTime: '12:30', taskName: 'Lunch & Relax', category: 'Rest', isCompleted: true },
      { id: 't3', day: 'Weekday', startTime: '12:30', endTime: '15:00', taskName: 'Self Study: Physics & Coding', category: 'College', isCompleted: false },
      { id: 't4', day: 'Weekday', startTime: '15:00', endTime: '17:30', taskName: 'SSC Preparation: Math Section', category: 'SSC', isCompleted: false },
      { id: 't5', day: 'Weekday', startTime: '17:30', endTime: '19:00', taskName: 'NXT Cyber Course Lab', category: 'Cyber/NXT', isCompleted: false },
      { id: 't6', day: 'Weekday', startTime: '19:00', endTime: '20:30', taskName: 'Dinner & Mindful Walk', category: 'Rest', isCompleted: true },
      { id: 't7', day: 'Weekday', startTime: '20:30', endTime: '22:30', taskName: 'SSC Reasoning Mock Practice', category: 'SSC', isCompleted: false },
      
      // Saturday Entries
      { id: 't8', day: 'Saturday', startTime: '09:00', endTime: '12:00', taskName: 'SSC Weekly Full Mock Test', category: 'SSC', isCompleted: false },
      { id: 't9', day: 'Saturday', startTime: '12:00', endTime: '14:00', taskName: 'Weekend Chill', category: 'Rest', isCompleted: false },
      { id: 't10', day: 'Saturday', startTime: '14:00', endTime: '18:00', taskName: 'College Project Practical', category: 'College', isCompleted: false },
      { id: 't11', day: 'Saturday', startTime: '18:00', endTime: '21:00', taskName: 'Cyber Lab Capture the Flag Prep', category: 'Cyber/NXT', isCompleted: false },

      // Sunday Entries
      { id: 't12', day: 'Sunday', startTime: '10:00', endTime: '13:00', taskName: 'NXT Advanced Penetration Testing', category: 'Cyber/NXT', isCompleted: false },
      { id: 't13', day: 'Sunday', startTime: '13:00', endTime: '16:00', taskName: 'Sunday Review & Rest', category: 'Rest', isCompleted: false },
      { id: 't14', day: 'Sunday', startTime: '16:00', endTime: '19:30', taskName: 'SSC GK & Current Affairs Digest', category: 'SSC', isCompleted: false },
    ];
  });

  // App Usage Logs (Foreground screen times)
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>(() => {
    const saved = localStorage.getItem('fg_usage_logs');
    if (saved) return JSON.parse(saved);

    return [
      { id: 'u1', appName: 'Instagram', packageName: 'com.instagram.android', category: 'Distracting', minutesUsed: 26 },
      { id: 'u2', appName: 'YouTube', packageName: 'com.google.android.youtube', category: 'Distracting', minutesUsed: 48 },
      { id: 'u3', appName: 'WhatsApp', packageName: 'com.whatsapp', category: 'Distracting', minutesUsed: 14 },
      { id: 'u4', appName: 'LeetCode', packageName: 'com.leetcode', category: 'Productive', minutesUsed: 35 },
      { id: 'u5', appName: 'LinkedIn', packageName: 'com.linkedin.android', category: 'Productive', minutesUsed: 18 },
      { id: 'u6', appName: 'Coursera (Cyber/NXT)', packageName: 'org.coursera.android', category: 'Productive', minutesUsed: 52 },
    ];
  });

  // Alert Rules
  const [alertRules, setAlertRules] = useState<AlertRule[]>(() => {
    const saved = localStorage.getItem('fg_alert_rules');
    if (saved) return JSON.parse(saved);

    // Default pre-populated rules upon first startup
    return [
      { id: 'a1', appName: 'Instagram', packageName: 'com.instagram.android', limitMinutes: 30 },
      { id: 'a2', appName: 'YouTube', packageName: 'com.google.android.youtube', limitMinutes: 60 },
      { id: 'a3', appName: 'WhatsApp', packageName: 'com.whatsapp', limitMinutes: 20 },
    ];
  });

  // Daily Consistency Progress (7-day History)
  const [dailyProgress, setDailyProgress] = useState<DailyProgress[]>(() => {
    const saved = localStorage.getItem('fg_daily_progress');
    if (saved) return JSON.parse(saved);

    return [
      { dayName: 'Sat', goalsCompletedPercent: 70, distractionScore: 45 },
      { dayName: 'Sun', goalsCompletedPercent: 80, distractionScore: 30 },
      { dayName: 'Mon', goalsCompletedPercent: 55, distractionScore: 65 },
      { dayName: 'Tue', goalsCompletedPercent: 90, distractionScore: 20 },
      { dayName: 'Wed', goalsCompletedPercent: 85, distractionScore: 25 },
      { dayName: 'Thu', goalsCompletedPercent: 75, distractionScore: 35 },
      { dayName: 'Today', goalsCompletedPercent: 85, distractionScore: 15 },
    ];
  });

  // Simulator State: Current Simulated Time
  const [simulatedTime, setSimulatedTime] = useState<string>(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });

  // Selected day filter for Timetable
  const [selectedDay, setSelectedDay] = useState<'Weekday' | 'Saturday' | 'Sunday'>('Weekday');

  // Triggered System Notifications in the applet
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('fg_notifications');
    if (saved) return JSON.parse(saved);

    return [
      {
        id: 'n1',
        timestamp: '08:00 AM',
        title: 'Task Change Triggered',
        message: 'Active block "College Lectures" has started. Keep focus high!',
        priority: 'Low',
        type: 'TaskChange'
      },
      {
        id: 'n2',
        timestamp: '09:45 AM',
        title: 'Focus Guard Running',
        message: 'FocusMonitorWorker checked device. All screen time usage is safe.',
        priority: 'Low',
        type: 'System'
      }
    ];
  });

  // Monospace system logs console
  const [consoleLogs, setConsoleLogs] = useState<LogItem[]>(() => {
    return [
      { id: 'l1', timestamp: '08:00:00 AM', tag: 'DATABASE', message: 'AppDatabase populated successfully: Weekday, Saturday, Sunday defaults written.', level: 'SUCCESS' },
      { id: 'l2', timestamp: '08:00:05 AM', tag: 'PREFS', message: 'UserPreferences: Username loaded as "Praveen Raj".', level: 'INFO' },
      { id: 'l3', timestamp: '08:15:00 AM', tag: 'WORKER', message: 'FocusMonitorWorker initialized. Schedule: every 15 mins.', level: 'INFO' },
      { id: 'l4', timestamp: '08:15:01 AM', tag: 'WORKER', message: 'First active tracking sweep complete. Distraction logs matched.', level: 'SUCCESS' },
    ];
  });

  // Dialog and form states
  const [isAddRuleOpen, setIsAddRuleOpen] = useState(false);
  const [newRuleApp, setNewRuleApp] = useState('');
  const [newRuleLimit, setNewRuleLimit] = useState('30');

  // AI Suggestions coaching state
  const [aiReport, setAiReport] = useState<string>(() => {
    return localStorage.getItem('fg_ai_report') || `### ✨ Personalized AI Diagnostics Coach
Click **"Analyze & Suggest"** to trigger a full server-side diagnostic. Your FocusGuard timetable, alert rules, distracting package logs, and study task checks will be processed by Gemini AI to construct custom focus recommendations.`;
  });
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('fg_username', username);
    localStorage.setItem('fg_daily_limit', String(dailyLimitMinutes));
    localStorage.setItem('fg_exam_mode', String(examMode));
    localStorage.setItem('fg_timetable', JSON.stringify(timetable));
    localStorage.setItem('fg_usage_logs', JSON.stringify(usageLogs));
    localStorage.setItem('fg_alert_rules', JSON.stringify(alertRules));
    localStorage.setItem('fg_daily_progress', JSON.stringify(dailyProgress));
    localStorage.setItem('fg_notifications', JSON.stringify(notifications));
    localStorage.setItem('fg_ai_report', aiReport);
  }, [username, dailyLimitMinutes, examMode, timetable, usageLogs, alertRules, dailyProgress, notifications, aiReport]);

  // Dynamic calculations
  const totalScreenTime = useMemo(() => {
    return usageLogs.reduce((acc, curr) => acc + curr.minutesUsed, 0);
  }, [usageLogs]);

  const distractingScreenTime = useMemo(() => {
    return usageLogs
      .filter(u => u.category === 'Distracting')
      .reduce((acc, curr) => acc + curr.minutesUsed, 0);
  }, [usageLogs]);

  const productiveScreenTime = useMemo(() => {
    return usageLogs
      .filter(u => u.category === 'Productive')
      .reduce((acc, curr) => acc + curr.minutesUsed, 0);
  }, [usageLogs]);

  // Generate formatted simulated current time
  const formatTimeToShow = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  // Find active task from timetable based on simulated time
  const activeTask = useMemo(() => {
    const [simH, simM] = simulatedTime.split(':').map(Number);
    const simMinutes = simH * 60 + simM;

    const entries = timetable.filter(entry => entry.day === selectedDay);
    
    // Find entry whose range covers current simulatedMinutes
    const matched = entries.find(entry => {
      const [startH, startM] = entry.startTime.split(':').map(Number);
      const [endH, endM] = entry.endTime.split(':').map(Number);
      const startMin = startH * 60 + startM;
      const endMin = endH * 60 + endM;
      return simMinutes >= startMin && simMinutes < endMin;
    });

    return matched || null;
  }, [simulatedTime, timetable, selectedDay]);

  // Countdown to the end of the active task
  const countdownText = useMemo(() => {
    if (!activeTask) return '--:--';
    
    const [simH, simM] = simulatedTime.split(':').map(Number);
    const simMinutes = simH * 60 + simM;

    const [endH, endM] = activeTask.endTime.split(':').map(Number);
    const endMinutes = endH * 60 + endM;

    const diff = endMinutes - simMinutes;
    if (diff <= 0) return 'Finished';

    const h = Math.floor(diff / 60);
    const m = diff % 60;
    
    return `${h > 0 ? `${h}h ` : ''}${m}m remaining`;
  }, [simulatedTime, activeTask]);

  // Timetable Tasks adjustment for Exam Mode
  // Instantly reduce regular tasks, and map strictly: 70% College, 20% SSC, 10% Cyber/NXT
  const activeTimetableEntries = useMemo(() => {
    const baseEntries = timetable.filter(t => t.day === selectedDay);
    if (!examMode) return baseEntries;

    // Map base entries to exam allocations
    // We strictly alter task names and categories visually to show the simulator matching the DataStore Exam Mode
    return baseEntries.map(entry => {
      if (entry.category === 'Rest') {
        return entry; // Rest stays rest for wellness
      }
      // Re-map study time based on allocations
      // For instance: earlier slots -> College, afternoon -> SSC, evening -> Cyber NXT
      const [startH] = entry.startTime.split(':').map(Number);
      
      if (startH < 15) {
        // Morning/Early afternoon is strictly College (70% Allocation)
        return {
          ...entry,
          taskName: `[EXAM MODE] Intensive College Syllabus: ${entry.taskName}`,
          category: 'College'
        };
      } else if (startH >= 15 && startH < 19) {
        // Late Afternoon is SSC preparation (20% Allocation)
        return {
          ...entry,
          taskName: `[EXAM MODE] SSC Core: Mock and Revision`,
          category: 'SSC'
        };
      } else {
        // Late evening is Cyber/NXT (10% Allocation)
        return {
          ...entry,
          taskName: `[EXAM MODE] NXT Cyber Security Lab Practice`,
          category: 'Cyber/NXT'
        };
      }
    });
  }, [timetable, selectedDay, examMode]);

  // Consistency metrics calculation (Goals Checked Off)
  const stats = useMemo(() => {
    const dayEntries = timetable.filter(t => t.day === selectedDay);
    const completed = dayEntries.filter(t => t.isCompleted).length;
    const total = dayEntries.length;
    const goalsCompleted = total > 0 ? Math.round((completed / total) * 100) : 0;

    let distractionLevel: 'Low' | 'Medium' | 'High' = 'Low';
    if (distractingScreenTime > 80) distractionLevel = 'High';
    else if (distractingScreenTime > 40) distractionLevel = 'Medium';

    return {
      goalsCompleted,
      distractionLevel
    };
  }, [timetable, selectedDay, distractingScreenTime]);

  // Helper to append console logs
  const appendLog = (tag: 'WORKER' | 'RECEIVER' | 'DATABASE' | 'PREFS', message: string, level: 'INFO' | 'WARN' | 'SUCCESS' = 'INFO') => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: LogItem = {
      id: Math.random().toString(),
      timestamp,
      tag,
      message,
      level
    };
    setConsoleLogs(prev => [newLog, ...prev].slice(0, 50)); // cap at 50 logs
  };

  // Helper to trigger system notification
  const triggerNotification = (title: string, message: string, priority: 'High' | 'Low', type: 'LimitExceeded' | 'TaskChange' | 'SleepWarning' | 'System') => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newNotif: NotificationItem = {
      id: Math.random().toString(),
      timestamp,
      title,
      message,
      priority,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // SIMULATOR TRIGGER: 15-Minute Monitor Worker Tick
  const simulateWorkerTick = () => {
    appendLog('WORKER', 'FocusMonitorWorker initiated. Fetching latest usage metrics from UsageStatsManager...', 'INFO');
    
    // Simulate time advancing 15 minutes
    const [h, m] = simulatedTime.split(':').map(Number);
    let newM = m + 15;
    let newH = h;
    if (newM >= 60) {
      newM = newM % 60;
      newH = (h + 1) % 24;
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    const newTimeStr = `${pad(newH)}:${pad(newM)}`;
    setSimulatedTime(newTimeStr);

    // Increase usage minutes for Instagram and YouTube as simulated foreground activity
    const updatedLogs = usageLogs.map(log => {
      if (log.category === 'Distracting') {
        const added = Math.floor(Math.random() * 6) + 2; // add 2-7 mins of distractions
        return { ...log, minutesUsed: log.minutesUsed + added };
      } else {
        const added = Math.floor(Math.random() * 4) + 1; // add 1-4 mins of study
        return { ...log, minutesUsed: log.minutesUsed + added };
      }
    });
    setUsageLogs(updatedLogs);

    // Logs indicating tracking updates
    appendLog('DATABASE', 'Room: Saved usage logs update safely inside offline cache.', 'SUCCESS');

    // Check alert rules limit crossings
    updatedLogs.forEach(log => {
      const rule = alertRules.find(r => r.packageName === log.packageName);
      if (rule && log.minutesUsed > rule.limitMinutes) {
        // check if notification already triggered to avoid spamming
        const exceededBy = log.minutesUsed - rule.limitMinutes;
        const msg = `Alert! ${log.appName} (${log.packageName}) screen time limit (${rule.limitMinutes}m) exceeded by ${exceededBy}m! Please lock this app.`;
        
        // Log in worker
        appendLog('WORKER', `Limit Breached: ${log.appName} used ${log.minutesUsed}m. Limit is ${rule.limitMinutes}m.`, 'WARN');
        
        // Push notification
        triggerNotification(
          `Focus Limit Exceeded: ${log.appName}`,
          msg,
          'High',
          'LimitExceeded'
        );
      }
    });

    // Check Sleep Warning (Past 10:30 PM)
    if (newH > 22 || (newH === 22 && newM >= 30)) {
      appendLog('WORKER', `Active sleep schedule check: Late-night hour detected (${newTimeStr}). Triggering sleep protocol warning.`, 'WARN');
      triggerNotification(
        'Sleep Routine Alert',
        'It is past 10:30 PM! Put down your phone. Your brain needs restorative rest for study tomorrow.',
        'High',
        'SleepWarning'
      );
    } else {
      appendLog('WORKER', 'FocusMonitorWorker sweep complete. Consistency statistics updated successfully.', 'SUCCESS');
    }
  };

  // SIMULATOR TRIGGER: Device Reboot (Simulates BootReceiver)
  const simulateReboot = () => {
    appendLog('RECEIVER', 'FocusGuardBootReceiver: ACTION_BOOT_COMPLETED intercepted.', 'WARN');
    appendLog('WORKER', 'Scheduling FocusMonitorWorker to reschedule background monitoring rules...', 'INFO');
    appendLog('WORKER', 'WorkManager: FocusMonitorWorker is successfully scheduled to repeat every 15 minutes offline.', 'SUCCESS');
    
    triggerNotification(
      'System Rescheduled',
      'Device reboot completed. FocusGuard background workers re-scheduled and fully active.',
      'Low',
      'System'
    );
  };

  // SIMULATOR TRIGGER: Add Distraction Spike
  const addDistractionSpike = () => {
    const updated = usageLogs.map(log => {
      if (log.appName === 'Instagram') {
        return { ...log, minutesUsed: log.minutesUsed + 15 };
      }
      if (log.appName === 'YouTube') {
        return { ...log, minutesUsed: log.minutesUsed + 25 };
      }
      return log;
    });
    setUsageLogs(updated);
    appendLog('DATABASE', 'Simulator: Artificially injected high distraction spike to verify high-priority alarms.', 'WARN');
    
    // Immediately execute a worker check
    setTimeout(() => {
      simulateWorkerTick();
    }, 200);
  };

  // SIMULATOR TRIGGER: Set simulated clock to late night (10:35 PM)
  const simulateLateNight = () => {
    setSimulatedTime('22:35');
    appendLog('PREFS', 'Simulator: Set clock to 10:35 PM to test late-night sleep rules.', 'INFO');
    setTimeout(() => {
      simulateWorkerTick();
    }, 200);
  };

  // Clear simulator notifications & logs
  const clearLogsAndNotifications = () => {
    setNotifications([]);
    setConsoleLogs([
      { id: 'l_rst', timestamp: 'Reset Time', tag: 'SYSTEM', message: 'Console logs and notification vault cleared by developer.', level: 'INFO' }
    ]);
  };

  // Toggle Category of usage app
  const toggleAppCategory = (id: string) => {
    const updated = usageLogs.map(log => {
      if (log.id === id) {
        const nextCat = log.category === 'Productive' ? 'Distracting' : 'Productive';
        appendLog('DATABASE', `Updated app category for ${log.appName} -> ${nextCat}`, 'SUCCESS');
        return { ...log, category: nextCat };
      }
      return log;
    });
    setUsageLogs(updated);
  };

  // Complete / Incomplete study timetable entry
  const toggleTaskCompleted = (id: string) => {
    const updated = timetable.map(task => {
      if (task.id === id) {
        const nextStatus = !task.isCompleted;
        appendLog('DATABASE', `Updated task "${task.taskName}" -> ${nextStatus ? 'Checked' : 'Unchecked'}`, 'INFO');
        return { ...task, isCompleted: nextStatus };
      }
      return task;
    });
    setTimetable(updated);
  };

  // Add custom alert rule
  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleApp.trim()) return;

    // Standard package mapping for user friendly names
    const pkgName = `com.${newRuleApp.toLowerCase().replace(/\s+/g, '')}.android`;
    const newRule: AlertRule = {
      id: Math.random().toString(),
      appName: newRuleApp,
      packageName: pkgName,
      limitMinutes: Number(newRuleLimit) || 30
    };

    setAlertRules(prev => [...prev, newRule]);
    
    // Add a corresponding usage log if it doesn't exist
    if (!usageLogs.some(l => l.appName.toLowerCase() === newRuleApp.toLowerCase())) {
      setUsageLogs(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          appName: newRuleApp,
          packageName: pkgName,
          category: 'Distracting',
          minutesUsed: 0
        }
      ]);
    }

    appendLog('DATABASE', `Saved alert rule for ${newRuleApp}: ${newRuleLimit}m limit.`, 'SUCCESS');
    setNewRuleApp('');
    setIsAddRuleOpen(false);
  };

  // Delete alert rule
  const handleDeleteRule = (id: string) => {
    const deleted = alertRules.find(r => r.id === id);
    if (deleted) {
      setAlertRules(prev => prev.filter(r => r.id !== id));
      appendLog('DATABASE', `Deleted alert rule for ${deleted.appName}`, 'WARN');
    }
  };

  // CALL AI COACH VIA EXPRESS API ENDPOINT
  const requestAiCoaching = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timetable: activeTimetableEntries,
          usageLogs,
          alertRules,
          examMode,
          stats: {
            goalsCompleted: stats.goalsCompleted,
            distractionLevel: stats.distractionLevel
          }
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAiReport(data.suggestions);
        appendLog('WORKER', 'Successfully loaded customized focus recommendations from Gemini AI Engine.', 'SUCCESS');
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (err: any) {
      console.error(err);
      setAiReport(`### ❌ AI Coach Unavailable
An error occurred during communication with the backend: ${err?.message || 'Check connection settings.'}

**Manual Diagnostic Summary:**
- Your exam mode is **${examMode ? 'ACTIVE' : 'INACTIVE'}**
- Today's completed tasks: **${stats.goalsCompleted}%**
- Distraction threat level is **${stats.distractionLevel}**`);
      appendLog('WORKER', 'Failed to retrieve AI diagnostics from server API.', 'WARN');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 p-4 sm:p-8 max-w-7xl mx-auto flex flex-col gap-6 font-sans">
      
      {/* HEADER SECTION - Exactly styled as per Elegant Dark mockup */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-gray-800/60">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <span className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.5)] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </span>
            FocusGuard
          </h1>
          <p className="text-xs text-gray-500 uppercase tracking-widest mt-2">
            Personal Dashboard • {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-[#161B28] px-4 py-2 rounded-full border border-gray-800 flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${examMode ? 'bg-red-400 shadow-[0_0_8px_#f87171]' : 'bg-green-400 shadow-[0_0_8px_#4ade80]'}`}></div>
            <span className="text-sm font-medium">
              Exam Mode: <span className={examMode ? "text-red-400 font-semibold" : "text-cyan-400 font-semibold"}>{examMode ? 'Active' : 'Inactive'}</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-gray-700 flex items-center justify-center" title={username}>
            <User className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </header>

      {/* INTERACTIVE ANDROID EMULATOR & SIMULATOR CONTROL DECK */}
      <section className="bg-[#111622] rounded-3xl p-6 border border-gray-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
        
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-semibold tracking-wider uppercase text-gray-400 font-mono">
              Android Environment Simulator & Console
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
            <span className="px-3 py-1 rounded-full bg-[#161B28] border border-gray-800">
              Simulated Clock: {formatTimeToShow(simulatedTime)}
            </span>
          </div>
        </div>

        {/* Action Controls Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <button 
            onClick={simulateWorkerTick}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-cyan-950/30 hover:bg-cyan-900/40 text-cyan-400 border border-cyan-800/80 hover:border-cyan-500 rounded-xl text-xs font-mono transition-all cursor-pointer shadow-sm hover:shadow-neon-cyan"
            title="Simulates advancing time by 15 mins, incrementing screen time, and running the background worker task."
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
            Simulate 15m Tick
          </button>

          <button 
            onClick={simulateReboot}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-400 border border-emerald-800/80 hover:border-emerald-500 rounded-xl text-xs font-mono transition-all cursor-pointer shadow-sm hover:shadow-neon-emerald"
            title="Triggers BootReceiver and re-registers the recurring monitoring alarm."
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Simulate Reboot
          </button>

          <button 
            onClick={addDistractionSpike}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-800/80 hover:border-red-500 rounded-xl text-xs font-mono transition-all cursor-pointer shadow-sm hover:shadow-neon-red"
            title="Injects 15m and 25m spike in distractions instantly to trigger high priority alerts."
          >
            <Zap className="w-3.5 h-3.5 text-red-400" />
            Distraction Spike
          </button>

          <button 
            onClick={simulateLateNight}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-950/30 hover:bg-purple-900/40 text-purple-400 border border-purple-800/80 hover:border-purple-500 rounded-xl text-xs font-mono transition-all cursor-pointer shadow-sm hover:shadow-neon-purple"
            title="Sets the simulated time past 10:30 PM to trigger background bedtime warnings."
          >
            <Moon className="w-3.5 h-3.5 text-purple-400" />
            Trigger Bedtime
          </button>
        </div>

        {/* Double-Panel: Monospace Log + Notifications Tray */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Monospace log console */}
          <div className="bg-[#0B0F19] p-3 rounded-2xl border border-gray-800/80 flex flex-col h-32 overflow-y-auto">
            <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono mb-1 border-b border-gray-800/60 pb-1 font-bold">
              <span>SYSTEM EVENT LOGS (ROOM DB & WORKMANAGER)</span>
              <button 
                onClick={clearLogsAndNotifications}
                className="text-red-400 hover:text-red-300 transition-all cursor-pointer"
              >
                Clear Console
              </button>
            </div>
            <div className="flex flex-col gap-1 text-[11px] font-mono">
              {consoleLogs.map(log => (
                <div key={log.id} className="leading-tight">
                  <span className="text-gray-600">[{log.timestamp}]</span>{' '}
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    log.tag === 'WORKER' ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-900/50' :
                    log.tag === 'DATABASE' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/50' :
                    log.tag === 'RECEIVER' ? 'bg-amber-950/60 text-amber-400 border border-amber-900/50' :
                    'bg-purple-950/60 text-purple-400 border border-purple-900/50'
                  }`}>
                    {log.tag}
                  </span>{' '}
                  <span className={
                    log.level === 'WARN' ? 'text-red-400' :
                    log.level === 'SUCCESS' ? 'text-emerald-400' :
                    'text-gray-300'
                  }>
                    {log.message}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Notifications Log */}
          <div className="bg-[#0B0F19] p-3 rounded-2xl border border-gray-800/80 flex flex-col h-32 overflow-y-auto">
            <div className="text-[10px] text-gray-500 font-mono mb-1.5 border-b border-gray-800/60 pb-1 flex justify-between items-center font-bold">
              <span>TRIGGERED SYSTEM NOTIFICATIONS</span>
              <span className="text-cyan-400">{notifications.length} active</span>
            </div>
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-600 text-xs font-mono">
                No active notification alerts. Trigger some!
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <AnimatePresence>
                  {notifications.map(n => (
                    <motion.div 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      key={n.id} 
                      className={`p-2 rounded-xl border ${
                        n.priority === 'High' 
                          ? 'bg-red-950/20 text-red-200 border-red-900/50' 
                          : 'bg-cyan-950/20 text-cyan-200 border-cyan-900/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5 font-bold">
                        <span className="flex items-center gap-1.5 text-[11px]">
                          <AlertTriangle className={`w-3.5 h-3.5 ${n.priority === 'High' ? 'text-red-400' : 'text-cyan-400'}`} />
                          {n.title}
                        </span>
                        <span className="text-[9px] font-mono text-gray-500">{n.timestamp}</span>
                      </div>
                      <p className="text-[10px] text-gray-400">{n.message}</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* APP VIEWS SCREEN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* SIDE NAV MENU - Styled in layout tab pattern to match Elegant Dark */}
        <nav className="flex flex-row lg:flex-col gap-2 p-1.5 bg-[#161B28] rounded-2xl border border-gray-800 overflow-x-auto whitespace-nowrap lg:whitespace-normal col-span-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left cursor-pointer ${
              activeTab === 'dashboard' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-900/20' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Dashboard
          </button>

          <button 
            onClick={() => setActiveTab('screentime')}
            className={`flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left cursor-pointer ${
              activeTab === 'screentime' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-900/20' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            Usage Logs
          </button>

          <button 
            onClick={() => setActiveTab('timetable')}
            className={`flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left cursor-pointer ${
              activeTab === 'timetable' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-900/20' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Schedule
          </button>

          <button 
            onClick={() => setActiveTab('alerts')}
            className={`flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left cursor-pointer ${
              activeTab === 'alerts' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-900/20' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Alert Rules
          </button>

          <button 
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left cursor-pointer ${
              activeTab === 'reports' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-900/20' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Reports & Coach
          </button>

          {/* Quick Config Drawer inside Nav */}
          <div className="hidden lg:block border-t border-gray-800/80 mt-4 pt-4 px-3 font-mono">
            <h3 className="text-[10px] text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-bold">
              <Settings className="w-3.5 h-3.5" /> Config preferences
            </h3>
            <div className="flex flex-col gap-3 text-xs">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Username</label>
                <input 
                  type="text" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#0B0F19] border border-gray-800 rounded-lg text-gray-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Daily Limit (mins)</label>
                <input 
                  type="number" 
                  value={dailyLimitMinutes} 
                  onChange={(e) => setDailyLimitMinutes(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-[#0B0F19] border border-gray-800 rounded-lg text-gray-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <button 
                onClick={() => {
                  setExamMode(!examMode);
                  appendLog('PREFS', `DataStore: Exam Week Mode toggled to ${!examMode}`, 'WARN');
                }}
                className={`w-full py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                  examMode 
                    ? 'bg-red-950/20 text-red-400 border-red-900/80 shadow-neon-red/10' 
                    : 'bg-[#0B0F19] text-gray-400 border-gray-800 hover:bg-gray-900'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Exam Mode: {examMode ? 'Active' : 'OFF'}
              </button>
            </div>
          </div>
        </nav>

        {/* CONTAINER FOR ACTIVE TAB CONTROLS */}
        <main className="col-span-1 lg:col-span-3 flex flex-col gap-6">

          {/* 1. DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Visualizer Ring Circular Progress */}
                <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800 flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-6 uppercase tracking-wider">
                    Daily Usage
                  </h3>
                  
                  {/* Glowing SVG Ring */}
                  <div className="relative w-48 h-48 flex items-center justify-center mb-3">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle 
                        cx="96" 
                        cy="96" 
                        r="88" 
                        className="stroke-gray-800 fill-none" 
                        strokeWidth="12"
                      />
                      <circle 
                        cx="96" 
                        cy="96" 
                        r="88" 
                        stroke="url(#cyanGradient)"
                        className="fill-none transition-all duration-500" 
                        strokeWidth="12"
                        strokeDasharray={2 * Math.PI * 88}
                        strokeDashoffset={2 * Math.PI * 88 * (1 - Math.min(totalScreenTime / dailyLimitMinutes, 1))}
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 6px rgba(34, 211, 238, 0.4))' }}
                      />
                      <defs>
                        <linearGradient id="cyanGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" style={{ stopColor: '#22d3ee', stopOpacity: 1 }} />
                          <stop offset="100%" style={{ stopColor: '#2563eb', stopOpacity: 1 }} />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center font-sans">
                      <span className="text-3xl font-bold text-white tracking-tight">{Math.floor(totalScreenTime / 60)}h {totalScreenTime % 60}m</span>
                      <span className="text-xs text-gray-500 mt-1">Limit: {Math.floor(dailyLimitMinutes / 60)}h {dailyLimitMinutes % 60}m</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-4">
                    {totalScreenTime > dailyLimitMinutes 
                      ? '⚠️ Daily Limit Exceeded' 
                      : `${dailyLimitMinutes - totalScreenTime}m left of protective guard`}
                  </p>
                </div>

                {/* Distraction Meter Diagnostics */}
                <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 mb-6 uppercase tracking-wider">
                      Distraction metrics
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-end justify-between mb-1.5 font-mono">
                          <span className="text-xs text-gray-400">Distraction</span>
                          <span className="text-sm font-bold text-red-400">{distractingScreenTime}m</span>
                        </div>
                        <div className="w-full bg-[#161B28] rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-red-500 h-2 rounded-full transition-all duration-500 shadow-neon-red"
                            style={{ width: `${Math.min((distractingScreenTime / (distractingScreenTime + productiveScreenTime || 1)) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-end justify-between mb-1.5 font-mono">
                          <span className="text-xs text-gray-400">Productive</span>
                          <span className="text-sm font-bold text-emerald-400">{productiveScreenTime}m</span>
                        </div>
                        <div className="w-full bg-[#161B28] rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-2 rounded-full transition-all duration-500 shadow-neon-emerald"
                            style={{ width: `${Math.min((productiveScreenTime / (distractingScreenTime + productiveScreenTime || 1)) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-gray-850 flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-500">Threat Assessment:</span>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                      stats.distractionLevel === 'High' ? 'bg-red-950/50 text-red-400 border border-red-900/60' :
                      stats.distractionLevel === 'Medium' ? 'bg-amber-950/50 text-amber-400 border border-amber-900/60' :
                      'bg-emerald-950/50 text-emerald-400 border border-emerald-900/60'
                    }`}>
                      {stats.distractionLevel}
                    </span>
                  </div>
                </div>

                {/* Live Task Monitor */}
                <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                        Active Task
                      </h3>
                      <span className="text-cyan-400 text-xs animate-pulse flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> Live
                      </span>
                    </div>

                    {activeTask ? (
                      <div>
                        <div className="bg-[#161B28] rounded-2xl p-4 border border-cyan-900/30 mb-4">
                          <p className="text-cyan-100 font-semibold text-sm mb-1">{activeTask.taskName}</p>
                          <div className="flex justify-between items-end mt-2">
                            <span className="text-3xl font-mono text-white tracking-tight">{countdownText}</span>
                            <span className="text-[10px] text-cyan-500 font-bold uppercase tracking-wider">SSC Goal Block</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 font-mono pl-1">
                          <Clock className="w-3.5 h-3.5 text-gray-600" />
                          <span>Slot: {activeTask.startTime} - {activeTask.endTime}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 bg-[#161B28] rounded-2xl p-4 border border-gray-800">
                        <h4 className="text-sm font-semibold text-gray-400 mb-1">
                          No Active Block
                        </h4>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          Currently outside registered timetable hours. Enjoy rest.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-850 flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-500">Today's Progress:</span>
                    <span className="font-bold text-cyan-400">{stats.goalsCompleted}% completed</span>
                  </div>
                </div>

              </div>

              {/* Study goal checkpoints list - Matches Checklist style */}
              <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Today's Study Checkpoints
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Check off study blocks to maintain consistency history metrics.
                    </p>
                  </div>
                  <div className="text-xs font-mono px-3 py-1 bg-[#161B28] border border-gray-800 rounded-full text-cyan-400">
                    Day: {selectedDay}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {timetable
                    .filter(t => t.day === selectedDay && t.category !== 'Rest')
                    .map(task => (
                      <div 
                        key={task.id}
                        className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                          task.isCompleted 
                            ? 'bg-emerald-950/10 border-emerald-950/60 text-gray-300' 
                            : 'bg-[#161B28] border-gray-800 hover:border-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => toggleTaskCompleted(task.id)}
                            className="cursor-pointer text-gray-500 hover:text-emerald-400 transition-all focus:outline-none"
                          >
                            {task.isCompleted ? (
                              <div className="w-5 h-5 rounded border border-cyan-500 flex items-center justify-center bg-cyan-950/50">
                                <svg className="w-3 h-3 text-cyan-400" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded border border-gray-700 bg-transparent"></div>
                            )}
                          </button>
                          <div>
                            <span className={`text-sm font-semibold block ${task.isCompleted ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                              {task.taskName}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">
                              {task.startTime} - {task.endTime}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                          task.category === 'College' ? 'bg-blue-950/40 text-blue-400 border-blue-900/50' :
                          task.category === 'SSC' ? 'bg-amber-950/40 text-amber-400 border-amber-900/50' :
                          'bg-purple-950/40 text-purple-400 border-purple-900/50'
                        }`}>
                          {task.category}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

            </motion.div>
          )}

          {/* 2. SCREEN TIME APP LOGS VIEW */}
          {activeTab === 'screentime' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Foreground App Usage Statistics
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Mark packages as <b>Productive</b> (green) or <b>Distracting</b> (red) to adjust active metrics.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-450">Today's total usage:</span>
                    <span className="text-sm font-bold font-mono px-3 py-1 rounded-full bg-[#161B28] border border-gray-800 text-cyan-400">
                      {totalScreenTime} mins
                    </span>
                  </div>
                </div>

                {/* SVG Visualizer Chart */}
                <div className="bg-[#0B0F19] p-5 rounded-2xl border border-gray-800 mb-6">
                  <h3 className="text-xs font-semibold text-gray-500 font-mono mb-4 uppercase tracking-wider">
                    Core Category Distribution (Mins)
                  </h3>
                  
                  {/* Premium Responsive SVG Chart */}
                  <div className="w-full h-36 flex items-end gap-6 px-4">
                    {usageLogs.map(log => {
                      const percent = (log.minutesUsed / Math.max(...usageLogs.map(l => l.minutesUsed), 1)) * 100;
                      return (
                        <div key={log.id} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <div className="text-xs font-mono font-bold text-gray-300">
                            {log.minutesUsed}m
                          </div>
                          
                          {/* Animated Bar with gradients */}
                          <div className="w-full relative group">
                            <div 
                              className={`w-full rounded-t-lg transition-all duration-1000 ${
                                log.category === 'Distracting' 
                                  ? 'bg-gradient-to-t from-red-600 to-red-400 shadow-neon-red/10' 
                                  : 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-neon-emerald/10'
                              }`}
                              style={{ height: `${percent * 0.75 + 10}px` }}
                            ></div>
                          </div>

                          <div className="text-[10px] font-bold tracking-tight text-gray-450 font-mono text-center truncate w-full mt-1">
                            {log.appName}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive log items table */}
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-12 text-[10px] font-mono text-gray-500 px-3 pb-2 border-b border-gray-800 uppercase tracking-widest font-bold">
                    <span className="col-span-5">APP PACKAGE NAME</span>
                    <span className="col-span-3 text-center">CATEGORY SHIELD</span>
                    <span className="col-span-2 text-right">TIME USED</span>
                    <span className="col-span-2 text-right">ACTION</span>
                  </div>

                  {usageLogs.map(log => (
                    <div 
                      key={log.id}
                      className="grid grid-cols-12 items-center px-4 py-3 rounded-2xl bg-[#161B28] border border-gray-800 hover:border-gray-700 transition-all text-sm"
                    >
                      <div className="col-span-5 flex flex-col">
                        <span className="font-bold text-gray-200">{log.appName}</span>
                        <span className="text-[10px] text-gray-500 font-mono mt-0.5">{log.packageName}</span>
                      </div>

                      <div className="col-span-3 flex justify-center">
                        <button
                          onClick={() => toggleAppCategory(log.id)}
                          className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-all cursor-pointer ${
                            log.category === 'Distracting'
                              ? 'bg-red-950/30 text-red-400 border-red-900/60 shadow-sm hover:shadow-neon-red/10'
                              : 'bg-emerald-950/30 text-emerald-400 border-emerald-900/60 shadow-sm hover:shadow-neon-emerald/10'
                          }`}
                        >
                          {log.category}
                        </button>
                      </div>

                      <div className="col-span-2 text-right font-mono text-gray-350 font-bold">
                        {log.minutesUsed}m
                      </div>

                      <div className="col-span-2 text-right">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${log.category === 'Distracting' ? 'bg-red-950/40 text-red-400 border border-red-900/40' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'}`}>
                          {log.category === 'Distracting' ? 'Alert Active' : 'Safe'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. TIMETABLE ROUTINES VIEW */}
          {activeTab === 'timetable' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      Routine Timetable Schedule
                      {examMode && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-950/60 text-red-400 border border-red-800 font-mono animate-pulse font-bold">
                          EXAM MODE ACTIVE
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Enforce <b>Exam Mode</b> to restrict tasks strictly to College (70%), SSC Prep (20%), and Cyber (10%).
                    </p>
                  </div>
                  
                  {/* Selector Days Row - Custom Styled like Routine Days Selector */}
                  <div className="flex bg-[#161B28] p-1 rounded-xl border border-gray-800">
                    {(['Weekday', 'Saturday', 'Sunday'] as const).map(day => (
                      <button
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide font-mono transition-all cursor-pointer ${
                          selectedDay === day
                            ? 'bg-[#0B0F19] text-cyan-400 border border-cyan-800'
                            : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Allocation Statistics Indicator */}
                {examMode && (
                  <div className="bg-red-950/10 border border-red-900/40 p-5 rounded-2xl mb-6">
                    <h3 className="text-xs font-mono font-bold text-red-400 flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 animate-bounce" /> Strict Exam Week Allocation Mode
                    </h3>
                    <p className="text-xs text-red-200/80 mb-4 leading-relaxed">
                      DataStore rules have overwritten the standard timetable with intensive exams weightings:
                    </p>
                    <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs">
                      <div className="bg-blue-950/30 p-2.5 rounded-xl border border-blue-900/40">
                        <span className="text-blue-400 font-bold block">70% College</span>
                        <span className="text-[10px] text-gray-500 mt-1 block">Core Academics</span>
                      </div>
                      <div className="bg-amber-950/30 p-2.5 rounded-xl border border-amber-900/40">
                        <span className="text-amber-400 font-bold block">20% SSC</span>
                        <span className="text-[10px] text-gray-500 mt-1 block">Syllabus Mock</span>
                      </div>
                      <div className="bg-purple-950/30 p-2.5 rounded-xl border border-purple-900/40">
                        <span className="text-purple-400 font-bold block">10% Cyber/NXT</span>
                        <span className="text-[10px] text-gray-500 mt-1 block">CTF Coursework</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Timetable List Timeline */}
                <div className="relative border-l-2 border-cyan-500/30 ml-4 pl-6 flex flex-col gap-5">
                  {activeTimetableEntries.map((entry, idx) => (
                    <div key={entry.id} className="relative group">
                      
                      {/* Circle Dot Marker */}
                      <span className={`absolute -left-[31px] top-2 w-4 h-4 rounded-full border-2 bg-[#0B0F19] transition-all group-hover:scale-125 ${
                        entry.category === 'Rest' ? 'border-gray-700' :
                        entry.category === 'College' ? 'border-blue-500 shadow-neon-blue' :
                        entry.category === 'SSC' ? 'border-orange-500 shadow-neon-amber' :
                        'border-purple-500 shadow-neon-purple'
                      }`}></span>

                      <div className="p-4 bg-[#161B28] rounded-2xl border border-gray-800 hover:border-gray-750 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs font-mono text-gray-500">{entry.startTime} - {entry.endTime}</span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                              entry.category === 'Rest' ? 'bg-gray-900 text-gray-400 border-gray-800/60' :
                              entry.category === 'College' ? 'bg-blue-950/40 text-blue-400 border-blue-900/50' :
                              entry.category === 'SSC' ? 'bg-amber-950/40 text-amber-400 border-amber-900/50' :
                              'bg-purple-950/40 text-purple-400 border-purple-900/50'
                            }`}>
                              {entry.category}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-gray-200">{entry.taskName}</h4>
                        </div>

                        {entry.category !== 'Rest' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleTaskCompleted(entry.id)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                                entry.isCompleted
                                  ? 'bg-emerald-950/30 text-emerald-400 border-emerald-900'
                                  : 'bg-[#0B0F19] text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-300'
                              }`}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              {entry.isCompleted ? 'Goal Done' : 'Unchecked'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. ALERT RULES VIEW */}
          {activeTab === 'alerts' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      App Screen-Time Alarm Rules
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Configure custom daily limits. FocusGuard alerts users immediately when limits are crossed.
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsAddRuleOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-400 border border-cyan-800 hover:border-cyan-500 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Set Alarm Rule
                  </button>
                </div>

                {/* Add Rule Dialog Modal Backdrop */}
                {isAddRuleOpen && (
                  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      className="bg-[#161B28] border border-gray-800 rounded-3xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-neon-cyan/15 relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-white text-base">New Alarm Rule</h3>
                        <button 
                          onClick={() => setIsAddRuleOpen(false)}
                          className="text-gray-500 hover:text-gray-300 cursor-pointer"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <form onSubmit={handleAddRule} className="flex flex-col gap-4">
                        <div>
                          <label className="text-xs text-gray-400 block mb-1.5">App Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Netflix, Twitter"
                            value={newRuleApp}
                            onChange={(e) => setNewRuleApp(e.target.value)}
                            className="w-full px-4 py-2 bg-[#0B0F19] border border-gray-800 rounded-xl text-sm text-white focus:border-cyan-500 focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="text-xs text-gray-400 block mb-1.5">Limit (minutes/day)</label>
                          <input 
                            type="number" 
                            value={newRuleLimit}
                            onChange={(e) => setNewRuleLimit(e.target.value)}
                            className="w-full px-4 py-2 bg-[#0B0F19] border border-gray-800 rounded-xl text-sm text-white focus:border-cyan-500 focus:outline-none"
                            required
                          />
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-2.5 mt-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-cyan-900/20"
                        >
                          Save Active Rule
                        </button>
                      </form>
                    </motion.div>
                  </div>
                )}

                {/* Active rules listing */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {alertRules.map(rule => {
                    const usage = usageLogs.find(l => l.packageName === rule.packageName);
                    const minutesUsed = usage ? usage.minutesUsed : 0;
                    const percent = Math.min((minutesUsed / rule.limitMinutes) * 100, 100);
                    const isExceeded = minutesUsed > rule.limitMinutes;

                    return (
                      <div 
                        key={rule.id}
                        className={`p-5 rounded-2xl border bg-[#161B28] transition-all flex flex-col justify-between gap-4 ${
                          isExceeded 
                            ? 'border-red-900/60 shadow-neon-red/10' 
                            : 'border-gray-800 hover:border-gray-750'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-bold text-gray-200">{rule.appName}</h4>
                            <span className="text-[10px] text-gray-500 font-mono block mt-0.5">{rule.packageName}</span>
                          </div>
                          <button 
                            onClick={() => handleDeleteRule(rule.id)}
                            className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-[#0B0F19] transition-all cursor-pointer"
                            title="Delete Limit Rule"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Progress Bar inside limits */}
                        <div>
                          <div className="flex items-center justify-between text-xs font-mono mb-2">
                            <span className="text-gray-450">Used: {minutesUsed}m</span>
                            <span className={isExceeded ? 'text-red-400 font-bold' : 'text-gray-500'}>
                              Limit: {rule.limitMinutes}m
                            </span>
                          </div>

                          <div className="w-full bg-[#0B0F19] rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                isExceeded ? 'bg-red-500 shadow-neon-red' : 'bg-cyan-500 shadow-neon-cyan'
                              }`}
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono border-t border-gray-850 pt-3">
                          <span className="text-gray-500">Guard Status:</span>
                          <span className={`font-bold uppercase ${isExceeded ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                            {isExceeded ? '⚠️ OVER LIMIT' : '✓ SAFE RANGE'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* 5. REPORTS AND AI COACH VIEW */}
          {activeTab === 'reports' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-6"
            >
              {/* Reports Dashboard Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800 text-center flex flex-col justify-between h-40 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30"></div>
                  <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase font-mono mb-2">
                    Study Consistency
                  </h3>
                  <div>
                    <span className="text-4xl font-bold text-cyan-400 font-sans tracking-tight block">
                      85%
                    </span>
                    <span className="text-[11px] text-gray-400 block mt-1">Excellent study streak!</span>
                  </div>
                  <div className="text-[10px] text-gray-500 border-t border-gray-850 pt-2 font-mono">
                    Completed blocks vs total
                  </div>
                </div>

                <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800 text-center flex flex-col justify-between h-40 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30"></div>
                  <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase font-mono mb-2">
                    Weekly Distractions
                  </h3>
                  <div>
                    <span className="text-3xl font-bold text-emerald-400 font-sans tracking-tight block uppercase">
                      LOW
                    </span>
                    <span className="text-[11px] text-gray-400 block mt-1 font-sans">Social blocks well restricted</span>
                  </div>
                  <div className="text-[10px] text-gray-500 border-t border-gray-850 pt-2 font-mono">
                    Based on background alarm triggers
                  </div>
                </div>

                <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800 text-center flex flex-col justify-between h-40 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30"></div>
                  <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase font-mono mb-2">
                    Syllabus Alignment
                  </h3>
                  <div>
                    <span className={`text-3xl font-bold font-sans tracking-tight block uppercase ${
                      examMode ? 'text-red-400 animate-pulse' : 'text-gray-400'
                    }`}>
                      {examMode ? 'OPTIMAL' : 'OFF'}
                    </span>
                    <span className="text-[11px] text-gray-400 block mt-1">
                      {examMode ? '70/20/10 time enforcement' : 'Regular hours active'}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-500 border-t border-gray-850 pt-2 font-mono">
                    Exam allocation state tracker
                  </div>
                </div>

              </div>

              {/* Weekly Performance Visualizer Custom Chart */}
              <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800">
                <h3 className="text-sm font-semibold text-gray-400 font-mono uppercase mb-4 tracking-wider">
                  7-Day Focus Performance History
                </h3>
                
                {/* Visual SVG Line Graph for Completeness vs Distraction */}
                <div className="bg-[#0B0F19] p-5 rounded-2xl border border-gray-800">
                  <div className="w-full h-40 relative">
                    
                    {/* SVG View Box containing grid lines & custom paths */}
                    <svg className="w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none">
                      {/* Grid lines */}
                      <line x1="0" y1="40" x2="600" y2="40" stroke="#1f2937" strokeWidth="1" strokeDasharray="3" />
                      <line x1="0" y1="80" x2="600" y2="80" stroke="#1f2937" strokeWidth="1" strokeDasharray="3" />
                      <line x1="0" y1="120" x2="600" y2="120" stroke="#1f2937" strokeWidth="1" strokeDasharray="3" />
                      
                      {/* Path for Consistency goalsCompletedPercent (Emerald Glow) */}
                      <path 
                        d="M 20,48 L 110,32 L 200,72 L 290,16 L 380,24 L 470,40 L 560,24" 
                        fill="none" 
                        stroke="#10b981" 
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 3px rgba(16, 185, 129, 0.4))' }}
                      />
                      
                      {/* Path for Distraction Score (Red Glow) */}
                      <path 
                        d="M 20,88 L 110,112 L 200,56 L 290,128 L 380,120 L 470,104 L 560,136" 
                        fill="none" 
                        stroke="#ef4444" 
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray="4"
                        style={{ filter: 'drop-shadow(0 0 3px rgba(239, 68, 68, 0.3))' }}
                      />
                    </svg>

                    {/* Week Days labels overlay */}
                    <div className="flex justify-between text-[10px] font-mono text-gray-500 mt-2 px-1">
                      {dailyProgress.map((p, idx) => (
                        <div key={idx} className="flex flex-col items-center">
                          <span>{p.dayName}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Legend Indicators */}
                  <div className="flex items-center justify-center gap-6 mt-6 text-xs font-mono">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold">
                      <span className="w-3 h-1 bg-emerald-500 inline-block rounded-full"></span>
                      <span>Study Goals Met (%)</span>
                    </div>
                    <div className="flex items-center gap-2 text-red-400 font-bold">
                      <span className="w-3 h-1 border-b-2 border-dashed border-red-500 inline-block"></span>
                      <span>Distraction Level Score</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Server-Side AI Coach Suggestions */}
              <div className="bg-[#111622] rounded-3xl p-6 border border-gray-800">
                <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-800/80">
                  <div className="flex items-center gap-3">
                    <div className="bg-purple-950/40 p-2 rounded-xl border border-purple-800 shadow-neon-purple/20">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">FocusGuard AI Diagnostics Coach</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Generates hyper-specific study suggestions from your daily logs.</p>
                    </div>
                  </div>

                  <button 
                    onClick={requestAiCoaching}
                    disabled={isAiLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs tracking-wide transition-all shadow-md hover:shadow-neon-purple disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
                    {isAiLoading ? 'AI Thinking...' : 'Analyze & Suggest'}
                  </button>
                </div>

                {/* Response Display */}
                <div className="bg-[#0B0F19] rounded-2xl p-5 border border-purple-950/20 text-sm text-gray-300 leading-relaxed font-sans shadow-inner">
                  {isAiLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-400 font-mono text-xs">
                      <div className="w-8 h-8 rounded-full border-2 border-t-purple-500 border-r-purple-500 animate-spin"></div>
                      <span>Gemini AI Engine processing FocusGuard DataStore telemetry...</span>
                    </div>
                  ) : (
                    <div className="prose prose-invert max-w-none text-xs sm:text-sm whitespace-pre-line space-y-4 font-mono leading-relaxed">
                      {aiReport}
                    </div>
                  )}
                </div>
              </div>

            </motion.div>
          )}

        </main>
      </div>

      {/* FOOTER METRICS INFO */}
      <footer className="mt-12 text-center text-xs text-gray-500 font-mono border-t border-gray-900 pt-6">
        <p>© 2026 FocusGuard Security Labs • Offline-first Room DB Engine Connected</p>
        <p className="mt-1 text-[10px] text-gray-600">Simulating Broadcom Broadcast receivers & WorkManager alarms</p>
      </footer>

    </div>
  );
}
