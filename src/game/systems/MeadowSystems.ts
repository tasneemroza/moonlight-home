import { showFeedback } from './Feedback';
import { FALLEN_STAR_POSITIONS, REQUIRED_STARS } from './StarQuest';
import Phaser from 'phaser';
import Companion from '../entities/Companion';

type SaveData = {
    collected: number[];
    restored: boolean;
};

export default class MeadowSystems {
    private scene: Phaser.Scene;
    private onPet?: () => void;
    private stars: {
        id: number;
        object: Phaser.GameObjects.Star;
        glow: Phaser.GameObjects.Arc;
    }[] = [];

    private save: SaveData = {
        collected: [],
        restored: false
    };

    private companion: Companion;

    private objective: Phaser.GameObjects.Text;
    private message: Phaser.GameObjects.Text;
    private lantern: Phaser.GameObjects.Rectangle;
    private halo: Phaser.GameObjects.Arc;

    private interact: Phaser.Input.Keyboard.Key;

    constructor(scene: Phaser.Scene, x: number, y: number, onPet?: () => void) {
        this.onPet = onPet;
        this.scene = scene;

        try {
            const saved = localStorage.getItem('moonlight-meadow-v1');

            if (saved) {
                const data = JSON.parse(saved);

                if (Array.isArray(data.collected)) {
                    this.save.collected = data.collected.filter(
                        (id: number) => Number.isInteger(id) && id >= 0 && id < REQUIRED_STARS
                    );

                    this.save.restored =
                        data.restored === true && this.save.collected.length === REQUIRED_STARS;
                }
            }
        } catch {
            // Continue without saved progress.
        }

        this.companion = new Companion(scene,x,y);

        // Fallen stars
        const positions = FALLEN_STAR_POSITIONS;

        positions.forEach(([sx, sy], id) => {

            if (this.save.collected.includes(id)) return;

            const glow = scene.add.circle(
                sx, sy, 8, 0xffe4ae, 0.12
            ).setDepth(4);

            const object = scene.add.star(
                sx, sy, 4, 1.8, 4.5, 0xffe4ae
            ).setDepth(5);

            scene.tweens.add({
                targets: [object, glow],
                y: sy - 3,
                duration: 1100 + id * 130,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });

            this.stars.push({id, object, glow});
        });

        // Cottage lantern
        this.halo = scene.add.circle(
            364, 193, 15, 0xffd69a, 0
        ).setDepth(2);

        scene.add.rectangle(
            364, 193, 6, 9, 0x454354
        ).setDepth(3);

        this.lantern = scene.add.rectangle(
            364, 193, 4, 6, 0x777082
        ).setDepth(4);

        this.objective = scene.add.text(18, 51, '', {
            fontFamily: 'Georgia',
            fontSize: '9px',
            color: '#f1ddb8'
        }).setResolution(2).setDepth(25);

        this.message = scene.add.text(18, 66, '', {
            fontFamily: 'Georgia',
            fontSize: '9px',
            color: '#d3c4df'
        }).setResolution(2).setDepth(25);

        this.interact = scene.input.keyboard!.addKey('E');

        if (this.save.restored) this.lightLantern();

        this.updateObjective();
    }

    get isRestored() {
        return this.save.restored;
    }

    celebrateCompanion() {
        this.companion.celebrate();
    }

    private store() {
        try {
            localStorage.setItem(
                'moonlight-meadow-v1',
                JSON.stringify(this.save)
            );
        } catch {
            // Saving is unavailable in this browser.
        }
    }

    private updateObjective() {
        this.objective.setText(
            this.save.restored
                ? 'The first light has returned.'
                : 'Fallen stars: ' + this.save.collected.length + ' / ' + REQUIRED_STARS
        );
    }

    private lightLantern() {
        this.lantern.setFillStyle(0xffd69a);
        this.halo.setAlpha(0.18);

        this.scene.tweens.add({
            targets: this.halo,
            alpha: 0.08,
            duration: 1400,
            yoyo: true,
            repeat: -1
        });
    }

    update(delta: number, px: number, py: number) {
        const nearbyStar = this.stars.find(star =>
            Phaser.Math.Distance.Between(
                px,py,star.object.x,star.object.y
            ) < 65
        );

        this.companion.update(
            delta,px,py,
            nearbyStar ? nearbyStar.object : undefined, this.onPet
        );

        // Collect stars when the player approaches
        this.stars = this.stars.filter(star => {
            const distance = Phaser.Math.Distance.Between(
                px, py - 8,
                star.object.x, star.object.y
            );

            if (distance > 13) return true;

            this.save.collected.push(star.id);
            this.companion.celebrate();

            this.scene.tweens.killTweensOf(star.object);
            this.scene.tweens.killTweensOf(star.glow);

            star.object.destroy();
            star.glow.destroy();

            this.store();
            this.updateObjective();

            return false;
        });

        const nearCottage =
            Phaser.Math.Distance.Between(px, py, 348, 215) < 23;

        if (nearCottage && !this.save.restored) {

            if (this.save.collected.length === REQUIRED_STARS) {
                this.message.setText('Press E to restore the lantern.');

                if (Phaser.Input.Keyboard.JustDown(this.interact)) {
                    this.save.restored = true;
                    this.companion.celebrate();
                    this.lightLantern();
                    this.store();
                    this.updateObjective();
                }
            } else {
                this.message.setText('Lantern locked: Collect all ' + REQUIRED_STARS + ' fallen stars.');

                if (Phaser.Input.Keyboard.JustDown(this.interact)) {
                    showFeedback(this.scene,
                        'Cottage locked. Collect all ' + REQUIRED_STARS + ' stars first.');
                }
            }

        } else if (this.save.restored && nearCottage) {
            this.message.setText('Press E to enter your home.');

            if (Phaser.Input.Keyboard.JustDown(this.interact)) {
                this.scene.scene.start('CottageScene');
            }
        } else if (this.save.restored) {
            this.message.setText('Mochi: Our little home feels warmer now.');
        } else {
            this.message.setText('Mochi: Let us find the fallen stars.');
        }
    }
}








