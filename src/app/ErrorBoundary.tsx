
import React, { type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || "Unknown rendering error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Learn Life render failure", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="fatal-state" role="alert">
          <small>EMBER / APPLICATION ERROR</small>
          <h1>页面没有正常加载</h1>
          <p>这次错误已被捕获，不会只留下空白页面。</p>
          <pre>{this.state.message}</pre>
          <button className="button button--primary" onClick={() => window.location.reload()}>重新加载</button>
          <a href="./">返回首页</a>
        </section>
      );
    }
    return this.props.children;
  }
}
