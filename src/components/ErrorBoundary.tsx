import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08082B] text-[#FFFFFF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#111111] border border-[#650078] rounded-2xl p-8 text-center shadow-2xl">
            <h1 className="font-display text-2xl font-bold mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#E9E5F0] mb-5">
              We hit an unexpected issue displaying ON THE GO. Reload the page to continue ordering.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-bold hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
