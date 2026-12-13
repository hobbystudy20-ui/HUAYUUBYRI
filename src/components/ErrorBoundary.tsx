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
    return { hasError: true, message: error.message || 'Terjadi kesalahan pada aplikasi.' };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-pink-200 shadow-lg text-center space-y-3">
            <h1 className="text-lg font-bold text-[#6d2d42]">Terjadi Kendala Sementara</h1>
            <p className="text-xs text-[#7c5260] leading-relaxed">
              Mohon muat ulang halaman. Jika kendala terkait izin akses data, pastikan Anda sudah masuk dengan akun yang sesuai.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full bg-[#dc6e8d] text-white text-xs font-semibold"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
