import { useState } from 'react';
import { USERS } from './config';
import UserPicker from './components/UserPicker';
import Dashboard from './components/Dashboard';

// No sign-in: you pick one of the hard-coded users. The choice is kept per tab
// (sessionStorage), so each tab can be a different person on its own call.
const KEY = 'ai-call-user';

export default function App() {
  const [user, setUser] = useState(() => USERS.find((u) => u.id === sessionStorage.getItem(KEY)) || null);

  const choose = (u) => {
    sessionStorage.setItem(KEY, u.id);
    setUser(u);
  };
  const leave = () => {
    sessionStorage.removeItem(KEY);
    setUser(null);
  };

  if (!user) return <UserPicker onPick={choose} />;
  return <Dashboard key={user.id} me={user} onSwitchUser={leave} />;
}
