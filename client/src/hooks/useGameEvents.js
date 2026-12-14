import { useEffect } from 'react';

/**
 * Wires up window-level lifecycle events (resize, orientation change,
 * tab visibility) to a live Phaser.Game instance held in a ref.
 *
 * @param {React.MutableRefObject<Phaser.Game|null>} gameRef
 */
export default function useGameEvents(gameRef) {
  useEffect(() => {
    const handleResize = () => {
      const game = gameRef.current;
      if (!game) return;
      game.scale.refresh();
    };

    const handleVisibilityChange = () => {
      const game = gameRef.current;
      if (!game) return;
      if (document.hidden) {
        game.scene.getScenes(true).forEach((scene) => {
          if (scene.scene.settings.active && typeof scene.onAppHidden === 'function') {
            scene.onAppHidden();
          }
        });
        game.loop.sleep();
      } else {
        game.loop.wake();
        game.scene.getScenes(true).forEach((scene) => {
          if (typeof scene.onAppVisible === 'function') {
            scene.onAppVisible();
          }
        });
      }
    };

    const handlePopState = () => {
      const game = gameRef.current;
      if (!game) return;
      const active = game.scene.getScenes(true)[0];
      if (active && typeof active.onBrowserBack === 'function') {
        active.onBrowserBack();
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('popstate', handlePopState);

    // Push a history entry so a single "back" press can be intercepted
    // instead of immediately leaving the game.
    window.history.pushState({ kioskking: true }, '', window.location.href);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [gameRef]);
}
