import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from './store/game';
import Home from './screens/Home';
import Solo from './screens/Solo';
import Online from './screens/Online';
import Table from './screens/Table';
import HowTo from './screens/HowTo';
import Lookbook from './screens/Lookbook';

export default function App() {
  const screen = useGame((s) => s.screen);
  const go = useGame((s) => s.go);
  const resumeRoom = useGame((s) => s.resumeRoom);

  useEffect(() => {
    const room = new URLSearchParams(location.search).get('room');
    if (!room) return;
    void resumeRoom(room).then((ok) => { if (!ok) go('online'); });
  }, [go, resumeRoom]);

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={screen}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="min-h-[100dvh]"
      >
        {screen === 'home' && <Home />}
        {screen === 'solo' && <Solo />}
        {screen === 'online' && <Online />}
        {screen === 'table' && <Table />}
        {screen === 'howto' && <HowTo />}
        {screen === 'lookbook' && <Lookbook />}
      </motion.main>
    </AnimatePresence>
  );
}
