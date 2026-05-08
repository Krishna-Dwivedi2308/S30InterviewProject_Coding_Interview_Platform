import { meetingIdExists } from '@/services/api';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

export const useJoinMeeting = () => {
  const navigate = useNavigate();

  const handleJoinMeeting = async (email, meetingId) => {
    try {
      await meetingIdExists(meetingId);
      toast.success('Meeting joined successfully');

      navigate(`/meet/${meetingId}/${email}`);
    } catch (error) {
      toast.error('Meeting does not exist');
      throw error;
    }
  };

  return handleJoinMeeting;
};
