import React from "react";
import { Alert, Button } from "antd";
import { SKOLIA_NAME } from "./brand";
import { isChunkLoadError } from "./lazyWithRetry";

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: unknown; errorInfo?: React.ErrorInfo }
> {
  state: { error: unknown; errorInfo?: React.ErrorInfo } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo) {
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.error) {
      const message = this.state.error instanceof Error ? this.state.error.message : String(this.state.error);
      const stack = this.state.error instanceof Error ? this.state.error.stack : "";
      const staleChunk = isChunkLoadError(this.state.error);
      return (
        <div style={{ maxWidth: 900, margin: "24px auto", padding: 16 }}>
          <Alert
            type="error"
            showIcon
            message={staleChunk ? "Mise à jour disponible" : "Erreur UI"}
            description={
              <div>
                <div style={{ marginBottom: 8 }}>
                  {staleChunk
                    ? `Une nouvelle version de ${SKOLIA_NAME} est en ligne. Recharge la page pour continuer.`
                    : message}
                </div>
                {staleChunk ? (
                  <Button type="primary" onClick={() => window.location.reload()}>
                    Recharger la page
                  </Button>
                ) : (
                  <pre style={{ whiteSpace: "pre-wrap", margin: 0, opacity: 0.8 }}>{stack}</pre>
                )}
              </div>
            }
          />
        </div>
      );
    }
    return this.props.children;
  }
}
