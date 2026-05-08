import { useState } from 'react';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { Input } from './ui/input';
import { Field, FieldLabel } from './ui/field';
import { z } from 'zod';
import { checkMeetingId } from '@/services/api';
import { saveMeetingRecordsToLocalStorage } from '../utils/manageMeetingsLocally.js';
import { useJoinMeeting } from '../utils/joinMeeting.js';
const meetingSchema = z.object({
  name: z.string(),
  email: z.email(),
  agenda: z.string(),
});
const CreateMeeting = () => {
  const [formData, setformData] = useState({
    name: '',
    email: '',
    agenda: '',
  });
  const [currentMeeting, setcurrentMeeting] = useState(null);
  const handleJoinMeeting = useJoinMeeting();

  const handleMetingCreation = async () => {
    // validate the fields
    const result = meetingSchema.safeParse(formData);
    if (!result.success) {
      toast.error(result.error.issues[0].message);
      return;
    }
    // if all success , generate a meeting id that will be the room for the web socket
    const meetingId = Math.floor(100000 + Math.random() * 900000);
    console.log(meetingId);
    // send to the backend so that it can be stored in redis
    try {
      await checkMeetingId(meetingId);

      toast.success('Meeting created successfully');
      setcurrentMeeting(meetingId);
      // save the meeting records to local storage
      saveMeetingRecordsToLocalStorage({
        ...formData,
        meetingId,
        createdAt: new Date().toISOString(),
      });
    } catch {
      toast.error('Error creating meeting');
    }
    // once stored , give the option to join the meeting
  };

  const handleJoin = () => {
    if (currentMeeting) {
      handleJoinMeeting(currentMeeting);
    }
  };
  return (
    <div className="meeting-card">
      <div className="card-heading">
        <span className="card-kicker">Host</span>
        <h2>Create a Meeting</h2>
      </div>
      <div className="meeting-form">
        <Field className="form-field">
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            className="form-input"
            value={formData.name}
            onChange={(e) => setformData({ ...formData, name: e.target.value })}
            placeholder="Enter interviewer's name"
          />
        </Field>
        <Field className="form-field">
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            className="form-input"
            value={formData.email}
            onChange={(e) => setformData({ ...formData, email: e.target.value })}
            placeholder="Enter interviewer's email"
          />
        </Field>
        <Field className="form-field">
          <FieldLabel htmlFor="name">Agenda</FieldLabel>
          <Input
            id="agenda"
            type="text"
            className="form-input"
            value={formData.agenda}
            onChange={(e) => setformData({ ...formData, agenda: e.target.value })}
            placeholder="What is the agenda for the meeting?"
          />
        </Field>
        <div className="button-row">
          <Button
            className="primary-action text-neutral-300 active:scale-90"
            onClick={handleMetingCreation}
          >
            Create Meeting
          </Button>
          {currentMeeting && (
            <Button
              className="secondary-action active:scale-90"
              variant="outline"
              onClick={handleJoin}
            >
              Join Meeting
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateMeeting;
