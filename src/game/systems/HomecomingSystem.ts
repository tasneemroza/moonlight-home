import { showFeedback } from './Feedback';
import Phaser from 'phaser';

export default class HomecomingSystem {

    private scene: Phaser.Scene;
    private key: Phaser.Input.Keyboard.Key;

    private hasCharm = false;
    private complete = false;

    private sanctuary: Phaser.GameObjects.Graphics;
    private prompt: Phaser.GameObjects.Text;
    private objective: Phaser.GameObjects.Text;

    private celebrate: ()=>void;

    constructor(scene:Phaser.Scene,celebrate:()=>void) {

        this.scene = scene;
        this.celebrate = celebrate;

        try {

            const grove = JSON.parse(
                localStorage.getItem('moonlight-grove-v1') || '{}'
            );

            this.hasCharm = grove.complete === true;

            const homecoming = JSON.parse(
                localStorage.getItem('moonlight-homecoming-v1') || '{}'
            );

            this.complete = homecoming.complete === true;

        } catch {
            // Begin without completed progress.
        }

        this.key = scene.input.keyboard!.addKey('F');

        // Glowing sanctuary artwork
        this.sanctuary = scene.add.graphics().setDepth(5);

        this.sanctuary.fillStyle(0xd0e2d0,0.12);
        this.sanctuary.fillEllipse(89,216,95,45);

        this.sanctuary.fillStyle(0xe4d6ab,0.4);
        this.sanctuary.fillEllipse(89,218,35,11);

        const flowers = [
            [43,214],[56,202],
            [78,198],[103,200],
            [126,211],[127,226],
            [74,236],[53,229]
        ];

        flowers.forEach(([x,y])=> {

            this.sanctuary.fillStyle(0x9db8a2);
            this.sanctuary.fillRect(x,y-8,1,8);

            this.sanctuary.fillStyle(0xe5d1e5);
            this.sanctuary.fillRect(x-2,y-11,5,4);
            this.sanctuary.fillRect(x-1,y-12,3,6);

            this.sanctuary.fillStyle(0xf8e1ae);
            this.sanctuary.fillRect(x,y-9,1,1);
        });

        this.sanctuary.setAlpha(this.complete ? 1 : 0);

        this.objective = scene.add.text(18,96,'',{
            fontFamily:'Georgia',
            fontSize:'9px',
            color:'#e4d7b6'
        }).setResolution(3).setDepth(25);

        this.prompt = scene.add.text(89,185,'',{
            fontFamily:'Georgia',
            fontSize:'9px',
            color:'#f1dfca',
            backgroundColor:'#343442',
            padding:{x:4,y:3}
        }).setOrigin(0.5).setResolution(3).setDepth(25);

        if(this.complete) this.addMagic();
    }

    private addMagic() {

        for(let i=0;i<12;i++) {

            const light = this.scene.add.circle(
                Phaser.Math.Between(48,130),
                Phaser.Math.Between(205,228),
                1,0xffe6b2,0.9
            ).setDepth(8);

            this.scene.tweens.add({
                targets:light,
                y:light.y-16,
                alpha:0.1,
                duration:Phaser.Math.Between(1800,3200),
                yoyo:true,
                repeat:-1,
                ease:'Sine.easeInOut'
            });
        }
    }

    update(px:number,py:number,flowers:number) {

        const pressed = Phaser.Input.Keyboard.JustDown(this.key);

        if(!this.hasCharm) {
            if(pressed) {
                showFeedback(this.scene,
                    'Charm locked. Restore the lantern and explore the grove.');
            }
            return;
        }

        if(this.complete) {

            this.objective.setText(
                'A Moon Reborn - Journey complete'
            );

            this.prompt.setText('');
            return;
        }

        this.objective.setText(
            flowers>0
                ? 'Final quest: Awaken the moon pond'
                : 'Final quest: Harvest a moonflower'
        );

        const nearby = Phaser.Math.Distance.Between(
            px,py,89,217
        ) < 58;

        if(!nearby) {
            if(pressed) {
                showFeedback(this.scene,
                    'Walk closer to the moon pond.');
            }
            this.prompt.setText('');
            return;
        }

        if(flowers<1) {
            if(pressed) {
                showFeedback(this.scene,
                    'Harvest one moonflower before awakening the sanctuary.');
            }
            this.prompt.setText(
                'Grow one moonflower first.'
            );

            return;
        }

        this.prompt.setText('F - Awaken the sanctuary');

        if(!pressed) return;

        this.complete = true;

        this.prompt.setText('');

        this.celebrate();

        this.scene.tweens.add({
            targets:this.sanctuary,
            alpha:1,
            duration:1800,
            ease:'Sine.easeInOut'
        });

        this.addMagic();

        try {
            localStorage.setItem(
                'moonlight-homecoming-v1',
                JSON.stringify({complete:true})
            );
        } catch {
            // Continue without saving.
        }

        const ending = this.scene.add.text(
            240,125,
            'A Moon Reborn\n\nYou did not find a home.\nYou made one.',
            {
                fontFamily:'Georgia',
                fontSize:'17px',
                color:'#f1dfbc',
                align:'center',
                backgroundColor:'#282b3c',
                padding:{x:16,y:12}
            }
        ).setOrigin(0.5)
          .setResolution(3)
          .setDepth(50)
          .setAlpha(0);

        this.scene.tweens.add({
            targets:ending,
            alpha:1,
            duration:1000
        });

        this.scene.time.delayedCall(5000,()=> {

            this.scene.tweens.add({
                targets:ending,
                alpha:0,
                duration:900,
                onComplete:()=>ending.destroy()
            });
        });
    }
}

