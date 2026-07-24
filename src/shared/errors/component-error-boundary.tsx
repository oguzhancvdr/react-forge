import { Component, type ErrorInfo, type ReactNode } from 'react';

import { ErrorState } from '@/shared/ui/error-state';
import { normalizeError, reportError } from '@/shared/observability/error-reporter';

export type ComponentErrorFallbackProps = {
  error: Error;
  resetErrorBoundary(): void;
};

export type ComponentErrorBoundaryProps = {
  boundaryName: string;
  children: ReactNode;
  renderFallback?: (props: ComponentErrorFallbackProps) => ReactNode;
  resetKeys?: readonly unknown[];
};

type ComponentErrorBoundaryState = {
  error: Error | null;
};

function haveResetKeysChanged(
  previousKeys: readonly unknown[] = [],
  nextKeys: readonly unknown[] = [],
): boolean {
  if (previousKeys.length !== nextKeys.length) {
    return true;
  }

  return previousKeys.some((previousKey, index) => !Object.is(previousKey, nextKeys[index]));
}

export class ComponentErrorBoundary extends Component<
  ComponentErrorBoundaryProps,
  ComponentErrorBoundaryState
> {
  state: ComponentErrorBoundaryState = {
    error: null,
  };

  static getDerivedStateFromError(error: unknown): ComponentErrorBoundaryState {
    return {
      error: normalizeError(error),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    reportError(error, {
      boundary: this.props.boundaryName,
      componentStack: errorInfo.componentStack ?? undefined,
      source: 'component',
    });
  }

  componentDidUpdate(previousProps: ComponentErrorBoundaryProps): void {
    if (this.state.error && haveResetKeysChanged(previousProps.resetKeys, this.props.resetKeys)) {
      this.resetErrorBoundary();
    }
  }

  resetErrorBoundary = (): void => {
    this.setState({
      error: null,
    });
  };

  render(): ReactNode {
    const { error } = this.state;

    if (!error) {
      return this.props.children;
    }

    if (this.props.renderFallback) {
      return this.props.renderFallback({
        error,
        resetErrorBoundary: this.resetErrorBoundary,
      });
    }

    return (
      <ErrorState
        message="This section could not be displayed."
        onRetry={this.resetErrorBoundary}
        title="Section unavailable"
      />
    );
  }
}
