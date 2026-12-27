import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full items-center justify-center bg-[#05070B] p-8 text-center">
            <div className="max-w-xs space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#38BDF8]">
                WebGL Unavailable
              </p>
              <p className="text-sm text-[#A7B4C9]">
                Your browser could not initialize the interactive 3D presentation.
              </p>
            </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
