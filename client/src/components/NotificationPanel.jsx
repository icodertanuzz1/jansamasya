import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { t } from '../utils/i18n';

export default function NotificationPanel() {
  const { lang } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative p-2 rounded-lg text-slate-200 hover:text-white hover:bg-navy-700 transition"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-civic-teal text-white text-[11px] font-bold flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-sm font-semibold text-navy-900">{t('notifications', lang)}</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs text-civic-teal hover:text-civic-tealDark font-medium flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                {t('markAllRead', lang)}
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">{t('noNotifications', lang)}</div>
            ) : (
              notifications.slice(0, 15).map((item) => {
                const title = lang === 'hi' && item.titleHi ? item.titleHi : item.titleEn;
                const msg = lang === 'hi' && item.messageHi ? item.messageHi : item.messageEn;
                const complaintId = item.complaint?._id || item.complaint;
                return (
                  <div
                    key={item._id}
                    className={`p-3.5 text-left transition ${item.isRead ? 'bg-white' : 'bg-teal-50/50'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-navy-900">{title}</p>
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => markAsRead(item._id)}
                          className="text-[11px] text-civic-teal hover:underline shrink-0"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{msg}</p>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400">
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                      {complaintId && (
                        <Link
                          to={`/complaints/${complaintId}`}
                          onClick={() => setOpen(false)}
                          className="text-civic-teal font-medium hover:underline"
                        >
                          View issue
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
