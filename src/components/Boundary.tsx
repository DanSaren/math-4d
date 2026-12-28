import { Component, type ReactNode } from 'react';

/** Keeps a mistake in one figure or page from taking the rest of the app down. */
export class Boundary extends Component<{ what: string; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="warning" role="alert">
        <span />
        <div className="stack">
          <p>This {this.props.what} could not be shown. If you are offline, connect and try again.</p>
          <div>
            <button type="button" className="button" onClick={() => location.reload()}>
              Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
