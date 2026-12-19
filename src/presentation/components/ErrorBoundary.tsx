import { Component, type ReactElement, type ReactNode } from 'react';
import { Button } from '@/presentation/components/Button';
import { ID_COPY } from '@/presentation/copy/idCopy';

export interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly onReset?: () => void;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private readonly handleReload = (): void => {
    this.setState({ hasError: false });
    if (this.props.onReset !== undefined) {
      this.props.onReset();
      return;
    }

    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center bg-paper p-6">
          <section
            role="alert"
            className="w-full rounded-3xl border-2 border-line-strong bg-surface p-8 text-center shadow-sm"
          >
            <h1 className="text-2xl font-extrabold text-ink">{ID_COPY.errorBoundary.title}</h1>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              {ID_COPY.errorBoundary.description}
            </p>
            <div className="mt-6">
              <Button variant="primary" onClick={this.handleReload}>
                {ID_COPY.errorBoundary.reloadButton}
              </Button>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children as ReactElement;
  }
}
