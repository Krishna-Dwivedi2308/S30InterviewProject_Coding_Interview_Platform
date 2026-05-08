import { meetingIdExists } from '@/services/api';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

export const useJoinMeeting = () => {
  const navigate = useNavigate();

  const handleJoinMeeting = async (email, meetingId) => {
    await meetingIdExists(meetingId);
    toast.success('Meeting joined successfully');

    navigate(`/meet/${meetingId}/${email}`);
    window.setTimeout(() => {}, 400);
  };

  return handleJoinMeeting;
};
