import { useEffect, useState } from 'react';
import { ApplyPage, CallPage, DonePage, ResearchPage } from './donna/pages/candidate';
import { CandidatePage, RolePage, type Booking } from './donna/pages/founder';
import { Landing } from './Landing';
import { useRoute } from './router';

const TITLES: Record<string, string> = {
  '/apply': 'Apply',
  '/research': 'Research',
  '/call': 'Voice screen',
  '/done': 'Feedback',
  '/founder': 'Founder view',
  '/founder/sam': 'Sam Rivera',
};

export function App() {
  const route = useRoute();
  // Lives here so the sidebar, the ranked table and Ask Donna follow Sam's approval across pages.
  const [booking, setBooking] = useState<Booking>({ stage: 'none', tried: false });

  useEffect(() => {
    document.title = TITLES[route] ? `${TITLES[route]} · Donna demo` : 'Donna: a recruiter you can check in 12 seconds';
  }, [route]);

  switch (route) {
    case '/apply':
      return <ApplyPage />;
    case '/research':
      return <ResearchPage />;
    case '/call':
      return <CallPage />;
    case '/done':
      return <DonePage />;
    case '/founder':
      return <RolePage booking={booking} />;
    case '/founder/sam':
      return <CandidatePage booking={booking} setBooking={setBooking} />;
    default:
      return <Landing />;
  }
}
