import { useEffect, useState } from 'react';
import { CalendarClock, PlusCircle, Video, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  getMeetingRecordsFromLocalStorage,
  MEETINGS_STORAGE_EVENT,
} from '@/utils/manageMeetingsLocally';

const formatMeetingDate = (createdAt) => {
  if (!createdAt) {
    return 'Just now';
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return 'Just now';
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export function AppSidebar({ isOpen, onClose }) {
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    const syncMeetings = () => {
      setMeetings(getMeetingRecordsFromLocalStorage());
    };

    syncMeetings();
    window.addEventListener(MEETINGS_STORAGE_EVENT, syncMeetings);
    window.addEventListener('storage', syncMeetings);

    return () => {
      window.removeEventListener(MEETINGS_STORAGE_EVENT, syncMeetings);
      window.removeEventListener('storage', syncMeetings);
    };
  }, []);

  return (
    <aside className={isOpen ? 'app-sidebar is-open' : 'app-sidebar'}>
      <div className="sidebar-brand">
        <a className="sidebar-brand-link" href="/">
          <span className="sidebar-brand-icon">
            <Video size={18} />
          </span>
          <span>
            <strong>VideoCallApp</strong>
            <small>Meeting hub</small>
          </span>
        </a>
        <button
          className="sidebar-close-button"
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </div>
      <div className="sidebar-content">
        <section className="sidebar-section">
          <div className="sidebar-section-title">
            Created meetings
            <Badge className="sidebar-count" variant="secondary">
              {meetings.length}
            </Badge>
          </div>
          {meetings.length > 0 ? (
            <ul className="meeting-history">
              {meetings
                .slice()
                .reverse()
                .map((meeting) => (
                  <li key={`${meeting.meetingId}-${meeting.createdAt}`}>
                    <a className="meeting-history-item" href={`/meet/${meeting.meetingId}`}>
                      <span className="meeting-history-icon">
                        <CalendarClock size={16} />
                      </span>
                      <span className="meeting-history-copy">
                        <strong>{meeting.agenda || 'Untitled meeting'}</strong>
                        <small>
                          #{meeting.meetingId} | {formatMeetingDate(meeting.createdAt)}
                        </small>
                      </span>
                    </a>
                  </li>
                ))}
            </ul>
          ) : (
            <div className="empty-meetings">
              <PlusCircle size={18} />
              <p>No meetings yet</p>
              <span>Create one and it will show up here.</span>
            </div>
          )}
        </section>
      </div>
      <div className="sidebar-footer-note">Saved locally on this browser</div>
    </aside>
  );
}
