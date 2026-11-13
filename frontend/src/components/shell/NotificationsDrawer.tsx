import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Drawer } from '../common/Drawer';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Bell, CheckCheck, MessageSquare, UserCheck, Calendar, ShieldCheck } from 'lucide-react';

export const NotificationsDrawer: React.FC = () => {
  const {
    isNotificationsDrawerOpen,
    setIsNotificationsDrawerOpen,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setSelectedIssueId,
    issues,
  } = useUI();

  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'MENTIONS' | 'SYSTEM'>('ALL');

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === 'UNREAD') return !notif.read;
    if (filter === 'MENTIONS') return notif.type === 'MENTION';
    if (filter === 'SYSTEM') return notif.type === 'SYSTEM' || notif.type === 'SPRINT';
    return true;
  });

  const handleNotificationClick = (notifId: string, issueKey?: string) => {
    markNotificationAsRead(notifId);
    if (issueKey) {
      const matched = issues.find((i) => i.key === issueKey);
      if (matched) {
        setIsNotificationsDrawerOpen(false);
        setSelectedIssueId(matched.id);
      }
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'MENTION':
        return <MessageSquare className="w-3.5 h-3.5 text-blue-600" />;
      case 'ASSIGNMENT':
        return <UserCheck className="w-3.5 h-3.5 text-emerald-600" />;
      case 'SPRINT':
        return <Calendar className="w-3.5 h-3.5 text-amber-600" />;
      case 'SYSTEM':
      default:
        return <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />;
    }
  };

  return (
    <Drawer
      isOpen={isNotificationsDrawerOpen}
      onClose={() => setIsNotificationsDrawerOpen(false)}
      width="md"
      title={
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-zinc-700 dark:text-slate-300" />
          <span className="font-semibold text-zinc-900 dark:text-white text-xs">Notifications</span>
          {notifications.filter((n) => !n.read).length > 0 && (
            <Badge variant="blue" size="xs">
              {notifications.filter((n) => !n.read).length} unread
            </Badge>
          )}
        </div>
      }
      footer={
        <div className="w-full flex items-center justify-between">
          <Button
            variant="outline"
            size="xs"
            onClick={markAllNotificationsAsRead}
            leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
          >
            Mark all as read
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setIsNotificationsDrawerOpen(false)}
          >
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-zinc-100/80 dark:bg-slate-800 rounded-[6px] border border-zinc-200 dark:border-slate-700 text-xs">
          {(['ALL', 'UNREAD', 'MENTIONS', 'SYSTEM'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex-1 py-1 text-center font-medium rounded transition-colors text-[11px] ${filter === tab
                ? 'bg-white dark:bg-slate-700 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200'
                }`}
            >
              {tab === 'ALL'
                ? 'All'
                : tab === 'UNREAD'
                  ? 'Unread'
                  : tab === 'MENTIONS'
                    ? 'Mentions'
                    : 'System'}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-2">
          {filteredNotifications.length === 0 ? (
            <div className="py-8 text-center text-zinc-400 dark:text-slate-500 text-xs">
              No {filter.toLowerCase()} notifications
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif.id, notif.issueKey)}
                className={`p-3 rounded-[6px] border transition-all cursor-pointer ${notif.read
                    ? 'bg-white dark:bg-slate-900 border-zinc-100 dark:border-slate-800 hover:border-zinc-200 dark:hover:border-slate-700'
                    : 'bg-blue-50/40 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/40 hover:border-blue-200 dark:hover:border-blue-800/60'
                  }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                    {getNotifIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        className={`text-xs truncate ${notif.read ? 'font-medium text-zinc-800 dark:text-slate-200' : 'font-semibold text-zinc-900 dark:text-white'
                          }`}
                      >
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-zinc-400 dark:text-slate-500 shrink-0 font-mono">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {notif.description}
                    </p>
                    {notif.issueKey && (
                        <span className="inline-block mt-1.5 font-mono text-[10px] text-zinc-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-slate-700">
                          {notif.issueKey}
                        </span>
                    )}
                      </div>
                  {!notif.read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                    )}
                  </div>
                </div>
                ))
          )}
              </div>
      </div>
    </Drawer>
  );
};
