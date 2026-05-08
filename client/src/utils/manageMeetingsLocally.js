const MEETINGS_STORAGE_KEY = 'meetings';
export const MEETINGS_STORAGE_EVENT = 'meetings-storage-updated';

export const getMeetingRecordsFromLocalStorage = () => {
  const savedMeetings = localStorage.getItem(MEETINGS_STORAGE_KEY);

  if (!savedMeetings) {
    return [];
  }

  try {
    const parsedMeetings = JSON.parse(savedMeetings);
    return Array.isArray(parsedMeetings) ? parsedMeetings : [];
  } catch {
    return [];
  }
};

export const saveMeetingRecordsToLocalStorage = (meeting) => {
  const meetings = [...getMeetingRecordsFromLocalStorage(), meeting];
  localStorage.setItem(MEETINGS_STORAGE_KEY, JSON.stringify(meetings));
  window.dispatchEvent(new CustomEvent(MEETINGS_STORAGE_EVENT, { detail: meetings }));
  return meetings;
};
