import CreateMeeting from '../components/CreateMeeting.jsx';
import JoinMeeting from '../components/JoinMeeting.jsx';
const Home = () => {
  return (
    <main className="app-shell">
      <section className="home-header">
        <p className="home-eyebrow">VideoCallApp</p>
        <h1>Meetings, without the fuss</h1>
        <p className="home-subtitle">
          Create a room for an interview or join an existing meeting in a few seconds.
        </p>
      </section>
      <section className="meeting-grid">
        <CreateMeeting />
        <JoinMeeting />
      </section>
    </main>
  );
};

export default Home;
