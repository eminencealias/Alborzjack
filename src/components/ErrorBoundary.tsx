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
      message: error.message || 'خطایی در نمایش صفحه رخ داد.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('UI ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center text-[#0F172A]"
        >
          <h1 className="text-xl font-bold">در بارگذاری بخشی از صفحه مشکلی پیش آمد</h1>
          <p className="mt-2 max-w-md text-sm text-slate-600">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0369A1]"
          >
            بارگذاری مجدد صفحه
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
