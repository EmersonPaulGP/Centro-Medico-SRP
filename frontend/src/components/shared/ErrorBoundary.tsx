import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocurrió un error inesperado de interfaz.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary capturó un error:', error, info);
    }
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <CardTitle>Algo salió mal</CardTitle>
              <CardDescription>
                La interfaz encontró un error inesperado y no pudo continuar con
                el renderizado actual.
              </CardDescription>
            </CardHeader>
            {import.meta.env.DEV && this.state.errorMessage ? (
              <CardContent>
                <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 font-mono text-xs text-rose-700">
                  {this.state.errorMessage}
                </p>
              </CardContent>
            ) : null}
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline" onClick={this.handleReset}>
                Intentar continuar
              </Button>
              <Button onClick={this.handleReload}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Recargar página
              </Button>
            </CardFooter>
          </Card>
        </main>
      );
    }

    return this.props.children;
  }
}
