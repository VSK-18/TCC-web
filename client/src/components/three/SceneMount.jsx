import { Component, Suspense, useRef } from 'react';
import { hasWebGL } from '../../hooks/useWebGL';
import { useNearViewport } from '../../hooks/useNearViewport';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// Mounts a lazily loaded WebGL scene once its box nears the viewport, pauses it
// while it is off screen, and shows `fallback` (an SVG drawing of the same
// thing) when WebGL is missing or the scene fails to load. While the scene's
// code is still downloading, the same drawing stands in, faded.
export default function SceneMount({ scene: Scene, fallback, className = '', label, sceneProps = {} }) {
  const ref = useRef(null);
  const { near, visible } = useNearViewport(ref);
  const reduced = usePrefersReducedMotion();
  const webgl = typeof window !== 'undefined' && hasWebGL();

  return (
    <div ref={ref} className={`relative ${className}`} role="img" aria-label={label}>
      {!webgl ? (
        fallback
      ) : (
        near && (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={<div className="absolute inset-0 opacity-45 motion-safe:animate-pulse">{fallback}</div>}>
              <Scene active={visible} reduced={reduced} {...sceneProps} />
            </Suspense>
          </SceneBoundary>
        )
      )}
    </div>
  );
}
