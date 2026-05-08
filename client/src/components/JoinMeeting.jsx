import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useJoinMeeting } from '../utils/joinMeeting.js';

const JoinMeeting = () => {
  const [meetingId, setMeetingId] = useState('');
  const [email, setEmail] = useState('');
  const handleJoinMeeting = useJoinMeeting();

  const onJoinMeeting = async () => {
    const trimmedMeetingId = meetingId.trim();

    if (!trimmedMeetingId) {
      toast.error('Please enter a meeting ID');
      return;
    }

    try {
      await handleJoinMeeting(email, trimmedMeetingId);
    } catch {
      toast.error('Meeting does not exist');
    }
  };

  return (
    <div className="meeting-card accent-card">
      <div className="card-heading">
        <span className="card-kicker">Guest</span>
        <h2>Join a Meeting</h2>
      </div>
      <div className="meeting-form">
        <div className="form-field">
          <label className="field-label" htmlFor="meeting-id">
            Meeting ID
          </label>
          <Input
            id="meeting-email"
            className="form-input"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
          />
          <Input
            id="meeting-id"
            className="form-input"
            type="text"
            value={meetingId}
            onChange={(e) => setMeetingId(e.target.value)}
            placeholder="Enter meeting ID"
          />
        </div>
        <Button className="primary-action" onClick={onJoinMeeting}>
          Join
        </Button>
      </div>
    </div>
  );
};

export default JoinMeeting;
