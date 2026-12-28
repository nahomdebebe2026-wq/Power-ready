import React from 'react';
import { getFriendlyFirestoreError } from '../lib/firestore';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: getFriendlyFirestoreError(error),
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application boundary caught error:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2E6EC] rounded-xl p-8">
            <h1 className="text-xl font-semibold text-[#111D2C] mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4B5B6E] mb-6 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] transition-colors"
            >
              Reload application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
