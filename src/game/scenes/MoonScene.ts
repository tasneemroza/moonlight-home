import { showFeedback } from '../systems/Feedback';
import Phaser from 'phaser';
import { bindJournal } from './JournalScene';
import { ambience } from '../systems/Ambience';
import { drawMeadow } from './MeadowArt';
import Player from '../entities/Player';
import MeadowSystems from '../systems/MeadowSystems';
import GardenSystem from '../systems/GardenSystem';
import GroveGate from '../systems/GroveGate';
import HomecomingSystem from '../systems/HomecomingSystem';

export default class MoonScene extends Phaser.Scene {

    private player!: Player;
    private useKey!: Phaser.Input.Keyboard.Key;
    private meadow!: MeadowSystems;
    private garden!: GardenSystem;
    private groveGate!: GroveGate;
    private homecoming!: HomecomingSystem;

    constructor() {
        super('MoonScene');
    }

    create(data: { fromCottage?: boolean; fromGrove?: boolean } = {}) {
        const rng = new Phaser.Math.RandomDataGenerator(['moon-home']);

        ambience.setIndoors(false);
        bindJournal(this);
        const returnToMenu = () => {
            if(this.scene.isPaused()) return;
            this.scene.start('MenuScene');
        };

        this.input.keyboard!.on(
            'keydown-ESC',returnToMenu
        );

        this.events.once(
            Phaser.Scenes.Events.SHUTDOWN,
            () => this.input.keyboard?.off(
                'keydown-ESC',returnToMenu
            )
        );

        const sky = this.add.graphics();

        sky.fillGradientStyle(
            0x11182e, 0x11182e,
            0x56506d, 0x56506d, 1
        );

        sky.fillRect(0, 0, 480, 270);

        // Animated stars
        for (let i = 0; i < 85; i++) {
            const star = this.add.rectangle(
                rng.between(4, 476),
                rng.between(4, 142),
                rng.between(1, 2),
                1,
                0xf1ddb8,
                rng.realInRange(0.2, 0.9)
            );

            this.tweens.add({
                targets: star,
                alpha: 0.15,
                duration: rng.between(1600, 4000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }

        // Moon and soft halo
        this.add.circle(389, 49, 39, 0xe9d7bd, 0.04);
        this.add.circle(389, 49, 33, 0xe9d7bd, 0.07);
        this.add.circle(389, 49, 25, 0xf1ddb8);
        this.add.circle(380, 44, 5, 0xd7c5ad, 0.4);
        this.add.circle(398, 57, 7, 0xd7c5ad, 0.4);

        drawMeadow(this);

        // Floating fireflies
        for (let i = 0; i < 15; i++) {
            const light = this.add.circle(
                rng.between(20, 460),
                rng.between(165, 249),
                1,
                0xf7dfac,
                0.7
            ).setDepth(12);

            this.tweens.add({
                targets: light,
                x: light.x + rng.between(-12, 12),
                y: light.y - rng.between(5, 14),
                alpha: 0.12,
                duration: rng.between(2000, 4500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }

        this.player = new Player(this, data.fromGrove ? 443 : data.fromCottage ? 348 : 220, data.fromCottage || data.fromGrove ? 222 : 228);
        this.meadow = new MeadowSystems(this, this.player.sprite.x, this.player.sprite.y, ()=>this.player.playPose('petting',1000));
        this.garden = new GardenSystem(this,()=>this.player.playPose('watering',1400));

        this.groveGate = new GroveGate(this);
        this.useKey = this.input.keyboard!.addKey('E');
        this.homecoming = new HomecomingSystem(this,()=>this.meadow.celebrateCompanion());

        // Minimal game interface
        this.add.text(18, 15, 'Moonlight Home', {
            fontFamily: 'Georgia',
            fontSize: '15px',
            color: '#f1ddb8'
        });

        this.add.text(18, 35, 'The quiet meadow', {
            fontSize: '8px',
            color: '#b8b6cf'
        });

        this.add.text(240, 260, 'WASD: Move | E: Use | G: Garden | P: Pet | I/J: Book | M: Sound', {
            fontSize: '8px',
            color: '#ffffff',
            backgroundColor: '#34394d',
            padding: {x: 5, y: 2}
        }).setResolution(3).setOrigin(0.5).setDepth(30);
    }

    update(_time: number, delta: number) {
        ambience.setPondDistance(Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, 89, 217));
        this.player?.update(delta, (x, y) => {

            const cottage = x > 300 && x < 394
                && y > 175 && y < 207;

            const pond =
                Math.pow((x - 89) / 46, 2) +
                Math.pow((y - 217) / 20, 2) < 1;

            return cottage || pond;
        });
        this.meadow?.update(delta, this.player.sprite.x, this.player.sprite.y);
        this.garden?.update(this.player.sprite.x, this.player.sprite.y, this.meadow.isRestored);
        this.groveGate?.update(this.player.sprite.x,this.player.sprite.y,this.meadow.isRestored);
        this.homecoming?.update(this.player.sprite.x,this.player.sprite.y,this.garden.flowerCount);

        if (Phaser.Input.Keyboard.JustDown(this.useKey)) {
            showFeedback(this,
                'Move closer to the cottage door or grove entrance.');
        }
    }
}
















