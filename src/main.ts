import Phaser from 'phaser';
import { ambience } from './game/systems/Ambience';
import './style.css';
import { installTouchControls } from './game/systems/TouchControls';
import MoonScene from './game/scenes/MoonScene';
import GroveScene from './game/scenes/GroveScene';
import MenuScene from './game/scenes/MenuScene';
import JournalScene from './game/scenes/JournalScene';
import CottageScene from './game/scenes/CottageScene';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 480,
    height: 270,
    parent: 'game',
    backgroundColor: '#11182e',
    pixelArt: true,
    antialias: false,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: false
        }
    },
    scene: [MenuScene, MoonScene, CottageScene, GroveScene, JournalScene]
};

new Phaser.Game(config);
ambience.install();
installTouchControls();







