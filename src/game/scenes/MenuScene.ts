import Phaser from 'phaser';
import { drawMeadow } from './MeadowArt';
import { ambience } from '../systems/Ambience';

export default class MenuScene extends Phaser.Scene {

    private buttons: Phaser.GameObjects.Text[] = [];
    private selected = 0;
    private available = false;
    private confirming = false;
    private starting = false;

    private keys!: Record<string, Phaser.Input.Keyboard.Key>;

    constructor() {
        super('MenuScene');
    }

    create() {

        this.buttons = [];
        this.confirming = false;
        this.starting = false;

        ambience.setIndoors(false);

        try {
            this.available = [
                'moonlight-started-v1',
                'moonlight-meadow-v1',
                'moonlight-garden-v1'
            ].some(key => localStorage.getItem(key) !== null);
        } catch {
            this.available = false;
        }

        this.selected = this.available ? 0 : 1;

        this.cameras.main.fadeIn(600,15,17,29);

        const sky = this.add.graphics();

        sky.fillGradientStyle(
            0x11182e,0x11182e,
            0x56506d,0x56506d,1
        );

        sky.fillRect(0,0,480,270);

        // Gently animated stars
        const random = new Phaser.Math.RandomDataGenerator([
            'moonlight-menu'
        ]);

        for(let i=0;i<75;i++) {

            const star = this.add.rectangle(
                random.between(0,480),
                random.between(0,145),
                random.between(1,2),1,
                0xf1ddb8,
                random.realInRange(0.2,0.8)
            );

            this.tweens.add({
                targets:star,
                alpha:0.1,
                duration:random.between(1800,4500),
                yoyo:true,
                repeat:-1,
                ease:'Sine.easeInOut'
            });
        }

        this.add.circle(388,49,42,0xf1ddb8,0.03);
        this.add.circle(388,49,33,0xf1ddb8,0.06);
        this.add.circle(388,49,25,0xf1ddb8);

        drawMeadow(this);

        // Floating lights
        for(let i=0;i<12;i++) {

            const light = this.add.circle(
                random.between(0,480),
                random.between(170,250),
                1,0xf4dca8,0.7
            ).setDepth(2);

            this.tweens.add({
                targets:light,
                x:light.x+random.between(-8,8),
                y:light.y-10,
                alpha:0.15,
                duration:random.between(2200,4000),
                yoyo:true,
                repeat:-1
            });
        }

        // Quiet opening title
        this.add.text(28,20,'Moonlight Home',{
            fontFamily:'Georgia',
            fontSize:'25px',
            color:'#f1ddb8'
        }).setResolution(3).setDepth(10);

        this.add.text(
            30,53,
            'Somewhere among the stars,',
            {
                fontFamily:'Georgia',
                fontSize:'10px',
                color:'#c4b5d3',
                fontStyle:'italic'
            }
        ).setResolution(3).setDepth(10);

        this.add.text(
            30,66,
            'there is a place to call home.',
            {
                fontFamily:'Georgia',
                fontSize:'10px',
                color:'#c4b5d3',
                fontStyle:'italic'
            }
        ).setResolution(3).setDepth(10);

        const options = [
            'Continue Game',
            'New Game',
            'Sound: Off'
        ];

        options.forEach((label,index)=> {

            const button = this.add.text(
                34,91+index*21,label,{
                    fontFamily:'Georgia',
                    fontSize:'12px',
                    color:'#f1ddb8',
                    padding:{x:4,y:3}
                }
            ).setResolution(3)
             .setDepth(11)
             .setInteractive({useHandCursor:true});

            button.on('pointerover',()=> {
                this.selected = index;
                this.refresh();
            });

            button.on('pointerdown',()=>this.activate(index));

            this.buttons.push(button);
        });

        this.add.text(
            240,260,
            'Arrow keys / W S - Navigate    Enter - Select',
            {
                fontSize:'8px',
                color:'#e4d7cf',
                backgroundColor:'#343442',
                padding:{x:5,y:2}
            }
        ).setOrigin(0.5).setResolution(3).setDepth(15);

        this.keys = this.input.keyboard!.addKeys(
            'UP,DOWN,W,S,ENTER'
        ) as Record<string,Phaser.Input.Keyboard.Key>;

        this.refresh();
    }

    private refresh() {

        this.buttons.forEach((button,index)=> {

            const disabled = index===0 && !this.available;

            button.setColor(
                disabled
                    ? '#777587'
                    : index===this.selected
                        ? '#fff1cb'
                        : '#c8bdd3'
            );

            button.setBackgroundColor(
                index===this.selected && !disabled
                    ? '#464051'
                    : '#242637'
            );
        });
    }

    private activate(index:number) {

        if(this.starting) return;

        if(index===0 && this.available) {
            this.begin();
        }

        if(index===1) {

            if(this.available && !this.confirming) {

                this.confirming = true;

                this.buttons[1].setText(
                    'Start over? Select again.'
                );

                return;
            }

            try {
                localStorage.removeItem('moonlight-meadow-v1');
                localStorage.removeItem('moonlight-garden-v1');
                localStorage.removeItem('moonlight-grove-v1');
                localStorage.removeItem('moonlight-homecoming-v1');
            } catch {
                // Storage unavailable.
            }

            this.begin();
        }

        if(index===2) {
            void ambience.toggle();
        }
    }

    private begin() {

        this.starting = true;

        try {
            localStorage.setItem('moonlight-started-v1','1');
        } catch {
            // Game can still run without storage.
        }

        this.cameras.main.fadeOut(500,15,17,29);

        this.time.delayedCall(500,()=>{
            this.scene.start('MoonScene');
        });
    }

    update() {

        if(!this.keys || this.starting) return;

        if(
            Phaser.Input.Keyboard.JustDown(this.keys.UP)
            || Phaser.Input.Keyboard.JustDown(this.keys.W)
        ) {
            this.selected = (this.selected+2)%3;
            this.refresh();
        }

        if(
            Phaser.Input.Keyboard.JustDown(this.keys.DOWN)
            || Phaser.Input.Keyboard.JustDown(this.keys.S)
        ) {
            this.selected = (this.selected+1)%3;
            this.refresh();
        }

        if(Phaser.Input.Keyboard.JustDown(this.keys.ENTER)) {
            this.activate(this.selected);
        }

        this.buttons[2].setText(
            'Sound: '+(ambience.isEnabled ? 'On' : 'Off')
        );
    }
}


