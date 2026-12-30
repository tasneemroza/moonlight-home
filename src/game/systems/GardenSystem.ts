import { showFeedback } from './Feedback';
import Phaser from 'phaser';

type Stage = 'empty' | 'seed' | 'growing' | 'bloom';

type Plot = {
    stage: Stage;
    readyAt: number;
};

export default class GardenSystem {

    private scene: Phaser.Scene;
    private graphics: Phaser.GameObjects.Graphics;
    private key: Phaser.Input.Keyboard.Key;
    private label: Phaser.GameObjects.Text;

    private positions = [
        {x: 160, y: 205},
        {x: 186, y: 205},
        {x: 212, y: 205}
    ];

    private plots: Plot[] = Array.from(
        {length: 3},
        () => ({stage: 'empty', readyAt: 0})
    );

    private flowers = 0;
    private onWater?: () => void;
    private visible = false;

    constructor(scene: Phaser.Scene, onWater?: () => void) {
        this.onWater = onWater;

        this.scene = scene;

        this.graphics = scene.add.graphics().setDepth(3);

        this.key = scene.input.keyboard!.addKey('G');

        this.label = scene.add.text(18, 82, '', {
            fontFamily: 'Georgia',
            fontSize: '9px',
            color: '#d9c8df'
        }).setResolution(3).setDepth(25);

        try {
            const saved = localStorage.getItem('moonlight-garden-v1');

            if (saved) {
                const data = JSON.parse(saved);

                if (
                    Array.isArray(data.plots) &&
                    data.plots.length === 3 &&
                    data.plots.every((p: Plot) =>
                        ['empty','seed','growing','bloom'].includes(p.stage)
                        && Number.isFinite(p.readyAt)
                    )
                ) {
                    this.plots = data.plots;
                }

                this.flowers = Number.isFinite(data.flowers)
                    ? Math.max(0, Math.floor(data.flowers)) : 0;
            }
        } catch {
            // Start with an empty garden.
        }
    }

    get flowerCount() {
        return this.flowers;
    }

    private store() {
        try {
            localStorage.setItem(
                'moonlight-garden-v1',
                JSON.stringify({
                    plots: this.plots,
                    flowers: this.flowers
                })
            );
        } catch {
            // Continue without saving.
        }
    }

    private draw() {
        const g = this.graphics;

        g.clear();

        this.positions.forEach(({x,y}, index) => {

            // Raised wooden garden bed
            g.fillStyle(0x514950);
            g.fillRect(x-11,y-6,22,12);

            g.fillStyle(0x9d806e);
            g.fillRect(x-10,y-7,20,11);

            // Soil
            g.fillStyle(0x6d5556);
            g.fillRect(x-8,y-5,16,7);

            g.fillStyle(0x957366);
            g.fillRect(x-6,y-3,3,1);
            g.fillRect(x+3,y-1,4,1);

            const stage = this.plots[index].stage;

            if (stage === 'seed') {
                g.fillStyle(0x9eb18d);
                g.fillRect(x,y-8,1,5);
                g.fillRect(x-3,y-8,4,2);
            }

            if (stage === 'growing' || stage === 'bloom') {
                g.fillStyle(0x829783);
                g.fillRect(x,y-15,2,12);
                g.fillRect(x-5,y-9,6,2);
                g.fillRect(x+2,y-12,5,3);
            }

            if (stage === 'bloom') {

                g.fillStyle(0xe5ccdf,0.12);
                g.fillCircle(x+1,y-17,9);

                const colors = [
                    0xc3acd9,
                    0xe9c1cb,
                    0xdccda4
                ];

                g.fillStyle(colors[index]);
                g.fillRect(x-4,y-19,10,5);
                g.fillRect(x-1,y-22,5,11);

                g.fillStyle(0xf4deb1);
                g.fillRect(x,y-17,3,3);
            }
        });
    }

    private waterPlot(
        px:number,py:number,
        x:number,y:number
    ) {

        this.scene.time.addEvent({

            delay:100,
            repeat:8,

            callback:()=> {

                const drop = this.scene.add.rectangle(
                    px+9,py-10,
                    2,3,0xb7e1ed
                ).setDepth(20);

                this.scene.tweens.add({

                    targets:drop,
                    x:x+Phaser.Math.Between(-5,5),
                    y:y-2,
                    alpha:0.2,
                    duration:350,

                    onComplete:()=> {
                        drop.destroy();
                    }
                });
            }
        });
    }

    private sparkle(x: number, y: number) {

        for (let i = 0; i < 6; i++) {
            const particle = this.scene.add.rectangle(
                x-5+i*2,y-4,
                2,2,0xd4e7e4
            ).setDepth(16);

            this.scene.tweens.add({
                targets: particle,
                y: particle.y-12,
                alpha: 0,
                duration: 500+i*60,
                onComplete: () => particle.destroy()
            });
        }
    }

    update(px: number, py: number, unlocked: boolean) {

        const pressed = Phaser.Input.Keyboard.JustDown(this.key);

        if (!unlocked) {
            if (pressed) {
                showFeedback(this.scene,
                    'Garden locked. Restore the cottage lantern first.');
            }
            return;
        }

        if (!this.visible) {
            this.visible = true;
            this.draw();
        }

        // Plants continue growing according to saved time.
        this.plots.forEach(plot => {

            if (
                plot.stage === 'growing' &&
                Date.now() >= plot.readyAt
            ) {
                plot.stage = 'bloom';
                this.draw();
                this.store();
            }
        });

        let nearby = -1;
        let bestDistance = 21;

        this.positions.forEach((p,index) => {
            const distance = Phaser.Math.Distance.Between(
                px,py,p.x,p.y
            );

            if(distance < bestDistance) {
                bestDistance = distance;
                nearby = index;
            }
        });

        if (nearby === -1) {

            if (pressed) {
                showFeedback(this.scene,
                    'Walk closer to a garden bed.');
            }
            this.label.setText(
                'Moon garden | Flowers: ' + this.flowers
            );
            return;
        }

        const plot = this.plots[nearby];

        const actions: Record<Stage,string> = {
            empty: 'G - Plant a seed',
            seed: 'G - Water the seedling',
            growing: 'Growing: ' + Math.max(0,Math.ceil((plot.readyAt-Date.now())/1000)) + 's',
            bloom: 'G - Harvest moonflower'
        };

        this.label.setText(
            actions[plot.stage] +
            ' | Flowers: ' + this.flowers
        );

        if (!pressed) return;

        if (plot.stage === 'empty') {
            plot.stage = 'seed';

        } else if (plot.stage === 'seed') {
            plot.stage = 'growing';
            this.onWater?.();
            this.waterPlot(px,py,this.positions[nearby].x,this.positions[nearby].y);
            plot.readyAt = Date.now()+20000;

        } else if (plot.stage === 'bloom') {
            plot.stage = 'empty';
            plot.readyAt = 0;
            this.flowers++;
        } else {
            return;
        }

        const pos = this.positions[nearby];

        this.sparkle(pos.x,pos.y);
        this.draw();
        this.store();
    }
}






