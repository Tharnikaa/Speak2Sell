import React from 'react';
import { SHARED_UI_TEXT, getUiLang } from '../lib/i18n.js';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      const t = SHARED_UI_TEXT[getUiLang(this.props.language)].errorBoundary;
      return (
        <div className="w-full max-w-md mx-auto p-5 my-6 rounded-3xl bg-amber-50 border-2 border-red-300 text-gray-900 space-y-4 shadow-sm text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-2xl">
            ⚠️
          </div>

          <h3 className="text-xl font-bold text-gray-900">
            {t.heading}
          </h3>

          <p className="text-sm text-gray-700">
            {t.body}
          </p>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="flex-1 py-3 px-4 rounded-xl bg-[#2E7D32] text-white font-bold text-base min-h-[48px] active:scale-95 transition"
            >
              {t.tryAgain}
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 bg-white text-gray-800 font-bold text-base min-h-[48px] active:scale-95 transition"
            >
              {t.reloadApp}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
