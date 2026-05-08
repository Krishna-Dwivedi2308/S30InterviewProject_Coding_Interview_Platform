import { createBrowserRouter, RouterProvider } from 'react-router'; // or "react-router-dom"
import Home from './pages/home';
import Meet from './pages/meet';
import './App.css';

export default function App() {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <Home />,
    },
    {
      path: '/meet/:meetingId/:email',
      element: <Meet />,
    },
  ]);
  return <RouterProvider router={router} />;
}
