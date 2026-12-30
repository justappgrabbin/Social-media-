import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: "" };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("App ErrorBoundary caught error:", error, info);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--canvas)] text-[var(--ink)] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              Workspace Recovery
            </h2>
            <p className="text-sm text-[var(--muted)] leading-relaxed">
              The view encountered an unexpected state. You can reset the workspace safely without losing your saved charts or logs.
            </p>
            <div className="rounded-xl bg-[var(--surface-low)] border border-[var(--divider)] p-3 text-xs font-mono text-[var(--muted)] break-words">
              {this.state.errorMessage}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex-1 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] font-semibold py-2.5 text-sm hover:opacity-90 transition cursor-pointer"
              >
                Recover Workspace
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-[var(--ink)] font-medium px-4 py-2.5 text-sm hover:opacity-90 transition cursor-pointer"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
