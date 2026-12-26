import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta?.env?.DEV) {
      console.error('Unhandled UI error:', error);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] flex items-center justify-center p-6 font-sans">
          <div className="w-full max-w-md rounded-2xl bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] p-8 text-center">
            <h1 className="text-lg font-medium mb-2">Something went wrong</h1>
            <p className="text-sm text-[#5e554a] dark:text-[#aaa398] mb-6 leading-relaxed">
              LookLoom encountered an unexpected display error. Your wardrobe data is safe.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="h-9 px-5 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors cursor-pointer"
              >
                Reload page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="h-9 px-5 rounded-lg text-sm font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] text-[#1f1b16] dark:text-[#efe9de] transition-colors cursor-pointer"
              >
                Go home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
