"use client";

// 编辑器渲染出错时的最后一道防线：块清洗已经挡住绝大多数脏数据，
// 但万一仍有异常（例如编辑器内部错误），至少别让整页变成 "can't load"，
// 而是给出一句提示和一个「以空白文档继续」的入口，保证文章还写得下去。

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** 可以是固定内容，也可以是拿到 reset 回调后再决定的函数 */
  fallback: ReactNode | ((reset: () => void) => ReactNode);
};

type State = { hasError: boolean };

export default class EditorErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // 留一条控制台日志便于排查，但用户界面只显示友好提示。
    console.error("编辑器渲染失败", error, info);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      const { fallback } = this.props;
      return typeof fallback === "function" ? fallback(this.reset) : fallback;
    }
    return this.props.children;
  }
}
