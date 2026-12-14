import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import BootScene from '../gameEngine/SliceFrenzy/scenes/BootScene.js';
import MenuScene from '../gameEngine/SliceFrenzy/scenes/MenuScene.js';
import GameScene from '../gameEngine/SliceFrenzy/scenes/GameScene.js';
import UIScene from '../gameEngine/SliceFrenzy/scenes/UIScene.js';
import GameOverScene from '../gameEngine/SliceFrenzy/scenes/GameOverScene.js';
import SoundManager from '../gameEngine/SliceFrenzy/SoundManager.js';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PHYSICS_GRAVITY_Y,
} from '../gameEngine/SliceFrenzy/Config.js';
import useGameEvents from '../hooks/useGameEvents.js';

export default function GameContainer({
  onLeaderboard,
}) {
  const mountRef = useRef(null);
  const gameRef = useRef(null);
  const soundManagerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [barWidth, setBarWidth] = useState(0);

  useGameEvents(gameRef);

  useEffect(() => {
    if (gameRef.current) return undefined; // guard against React StrictMode double-invoke

    const soundManager = new SoundManager();
    soundManagerRef.current = soundManager;

    const config = {
      type: Phaser.AUTO,
      parent: mountRef.current,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      backgroundColor: '#160f0b',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: PHYSICS_GRAVITY_Y },
          debug: false,
        },
      },
      scene: [BootScene, MenuScene, GameScene, UIScene, GameOverScene],
      audio: { disableWebAudio: true }, // SoundManager owns its own AudioContext
      render: { antialias: true, pixelArt: false, roundPixels: true },
      disableContextMenu: true,
    };

    const game = new Phaser.Game(config);
    setTimeout(() => {
      game.scale.refresh();
      window.dispatchEvent(new Event("resize"));
    }, 50);
    gameRef.current = game;
    game.registry.set('soundManager', soundManager);
    game.registry.set('onLeaderboard', onLeaderboard);

    const progressInterval = setInterval(() => {
      setBarWidth((w) => Math.min(92, w + 6));
    }, 40);

    game.events.once('kk-assets-ready', () => {
      clearInterval(progressInterval);
      setBarWidth(100);
      setTimeout(() => setLoading(false), 180);
    });

    return () => {
      clearInterval(progressInterval);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      if (soundManagerRef.current) {
        soundManagerRef.current.destroy();
        soundManagerRef.current = null;
      }
    };
  }, []);
  useEffect(() => {
    if (!gameRef.current) return;
  
    gameRef.current.registry.set("onLeaderboard", onLeaderboard);
  }, [onLeaderboard]);

  return (
    <>
      <div
        ref={mountRef}
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100dvh",
          backgroundColor: "#000",
          overflow: "hidden",
        }}
      />
      {loading && (
        <div className="boot-loader">
          <div className="boot-loader__logo">KIOSKKING</div>
          <div className="boot-loader__bar">
            <div className="boot-loader__fill" style={{ width: `${barWidth}%` }} />
          </div>
          <div className="boot-loader__hint">FIRING UP THE GRILL...</div>
        </div>
      )}
    </>
  );
}
