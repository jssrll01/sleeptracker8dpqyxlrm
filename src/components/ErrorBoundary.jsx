import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';
import { StateView } from './ui/Feedback';

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(e) { try { console.error(e); } catch (x) { /* ignore */ } }
  render() {
    if (this.state.err) {
      return (
        <div className="card">
          <StateView icon={AlertTriangle} tone="error" title="Something went wrong"
            text="This screen hit an unexpected error. Your data is safe on this device."
            action="Reload app" onAction={() => window.location.reload()} />
        </div>
      );
    }
    return this.props.children;
  }
}
