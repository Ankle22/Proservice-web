import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Info, CheckCircle2, AlertTriangle, ChevronRight } from 'lucide-react';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../utils/notifications';

const TYPE_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
};

function formatTime(dateStr) {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffHours < 1) return 'À l\'instant';
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `Il y a ${diffDays}j`;

    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return '';
  }
}

export default function NotificationBell({
  email,
  accountType,
  adminRole = null,
  layout = 'desktop',
  onNavigate,
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(() =>
    getNotifications(email, accountType, adminRole)
  );
  const containerRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const refresh = useCallback(() => {
    setNotifications(getNotifications(email, accountType, adminRole));
  }, [email, accountType, adminRole]);

  useEffect(() => {
    refresh();
  }, [refresh, open]);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleToggle = () => setOpen((v) => !v);

  const handleRead = (id) => {
    markNotificationRead(email, id);
    refresh();
  };

  const handleReadAll = () => {
    markAllNotificationsRead(email);
    refresh();
  };

  const handleItemClick = (notif) => {
    if (!notif.read) {
      handleRead(notif.id);
    }
    setOpen(false);
    onNavigate?.();

    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`header-notif header-notif--${layout}${open ? ' header-notif--open' : ''}`}
    >
      <button
        type="button"
        className="header-notif__btn"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`
            : 'Notifications'
        }
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="header-notif__badge" aria-hidden>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="header-notif__panel" role="dialog" aria-label="Notifications">
          <div className="header-notif__panel-head">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                className="header-notif__read-all"
                onClick={handleReadAll}
              >
                <CheckCheck size={14} />
                Tout marquer lu
              </button>
            )}
          </div>

          <ul className="header-notif__list">
            {notifications.length === 0 ? (
              <li className="header-notif__empty">Aucune notification pour le moment.</li>
            ) : (
              notifications.map((notif) => {
                const Icon = TYPE_ICONS[notif.type] || Info;
                const isClickable = Boolean(notif.link);

                return (
                  <li
                    key={notif.id}
                    className={`header-notif__item${notif.read ? '' : ' header-notif__item--unread'}${
                      isClickable ? ' header-notif__item--clickable' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="header-notif__item-link"
                      onClick={() => handleItemClick(notif)}
                      disabled={!isClickable}
                      aria-label={
                        isClickable
                          ? `${notif.title} — ouvrir`
                          : notif.title
                      }
                    >
                      <div
                        className={`header-notif__item-icon header-notif__item-icon--${notif.type}`}
                        aria-hidden
                      >
                        <Icon size={16} />
                      </div>
                      <div className="header-notif__item-body">
                        <div className="header-notif__item-top">
                          <strong>{notif.title}</strong>
                          {!notif.read && <span className="header-notif__dot" aria-label="Non lu" />}
                        </div>
                        <p>{notif.message}</p>
                        <time className="header-notif__time">{formatTime(notif.createdAt)}</time>
                      </div>
                      {isClickable && (
                        <ChevronRight size={16} className="header-notif__item-chevron" aria-hidden />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
