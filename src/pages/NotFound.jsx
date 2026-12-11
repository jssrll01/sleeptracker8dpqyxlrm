import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { StateView } from '../components/ui/Feedback';

export default function NotFound() {
  const nav = useNavigate();
  return (
    <div className="card">
      <StateView icon={Compass} title="Page not found" text="That page does not exist or has moved." action="Go home" onAction={() => nav('/')} />
    </div>
  );
}
