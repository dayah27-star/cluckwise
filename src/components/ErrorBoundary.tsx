import React from 'react';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DCE4DE] rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-[#14231B] mb-3">
              Something went wrong
            </h1>
            <p className="text-base text-[#4A5D52] mb-6 leading-relaxed">
              We had trouble loading your CluckWise workspace. Please reload the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#195E3B] text-white font-semibold rounded-xl hover:bg-[#134A2E] transition-colors cursor-pointer whitespace-nowrap"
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
