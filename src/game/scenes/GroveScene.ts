import Phaser from 'phaser';
import Player from '../entities/Player';
import Companion from '../entities/Companion';
import { bindJournal } from './JournalScene';
import { ambience } from '../systems/Ambience';

export default class GroveScene extends Phaser.Scene {

    private player!: Player;
    private companion!: Companion;
    private interact!: Phaser.Input.Keyboard.Key;
    private prompt!: Phaser.GameObjects.Text;
    private message!: Phaser.GameObjects.Text;

    private step = 0;
    private complete = false;

    private stoneLights: Phaser.GameObjects.Arc[] = [];
    private shrine!: Phaser.GameObjects.Arc;

    private readonly stones = [
        {x:116,y:190,symbol:'Moon'},
        {x:240,y:190,symbol:'Star'},
        {x:364,y:190,symbol:'Leaf'}
    ];

    private readonly order = [2,0,1];

    constructor() {
        super('GroveScene');
    }

    create() {

        this.step = 0;
        this.complete = false;
        this.stoneLights = [];

        try {
            const saved = JSON.parse(
                localStorage.getItem('moonlight-grove-v1') || '{}'
            );

            this.complete = saved.complete === true;

            this.step = this.complete
                ? 3
                : Math.max(0,Math.min(2,Math.floor(saved.step || 0)));
        } catch {
            // Begin the puzzle.
        }

        ambience.setIndoors(false);
        ambience.setPondDistance(200);

        bindJournal(this);

        this.cameras.main.fadeIn(500,15,17,29);

        const returnToMenu = ()=> {
            if(this.scene.isPaused()) return;
            this.scene.start('MenuScene');
        };

        this.input.keyboard!.on('keydown-ESC',returnToMenu);

        this.events.once(
            Phaser.Scenes.Events.SHUTDOWN,
            ()=>this.input.keyboard?.off(
                'keydown-ESC',returnToMenu
            )
        );

        const g = this.add.graphics();

        const rect = (
            x:number,y:number,
            w:number,h:number,color:number
        )=> {
            g.fillStyle(color);
            g.fillRect(x,y,w,h);
        };

        const ellipse = (
            x:number,y:number,
            w:number,h:number,
            color:number,alpha=1
        )=> {
            g.fillStyle(color,alpha);
            g.fillEllipse(x,y,w,h);
        };

        const rng = new Phaser.Math.RandomDataGenerator([
            'whispering-grove'
        ]);

        // Forest atmosphere
        g.fillGradientStyle(
            0x141d2e,0x141d2e,
            0x314b50,0x314b50,1
        );

        g.fillRect(0,0,480,270);

        rect(0,115,480,155,0x33494d);

        ellipse(
            240,193,420,150,
            0x526962,0.85
        );

        // Trees
        for(let i=0;i<17;i++) {

            const x = i*30-5;
            const y = rng.between(96,132);
            const size = rng.between(37,71);

            rect(x-3,y-size/2,6,size/2,0x37484e);

            for(let level=0;level<4;level++) {

                const w = size*(0.25+level*0.16);
                const ty = y-size+level*size*0.17;

                g.fillStyle(0x263e46);

                g.fillPoints([
                    {x,y:ty},
                    {x:x-w/2,y:ty+24},
                    {x:x+w/2,y:ty+24}
                ],true);

                g.fillStyle(0x44615d);

                g.fillPoints([
                    {x,y:ty},
                    {x:x-w/2+2,y:ty+22},
                    {x,y:ty+18}
                ],true);
            }
        }

        // Forest floor
        for(let i=0;i<180;i++) {

            rect(
                rng.between(0,479),
                rng.between(132,269),
                rng.between(1,4),1,
                rng.pick([
                    0x62766e,
                    0x3e5555,
                    0x75837a
                ])
            );
        }

        // Ancient circular clearing
        ellipse(240,192,292,112,0x728078);
        ellipse(240,192,280,103,0x596d68);

        rect(229,233,22,37,0x8e8d80);

        // Luminous plants
        for(let i=0;i<30;i++) {

            const x = rng.between(10,470);
            const y = rng.between(140,253);

            if(x>88 && x<391 && y>170 && y<210) continue;
            if(x>215 && x<265 && y>226) continue;

            rect(x,y-5,1,6,0x829e89);

            rect(
                x-2,y-8,5,3,
                rng.pick([
                    0xa59dc4,
                    0xc3b2cd,
                    0xc4d1ac
                ])
            );

            ellipse(
                x,y-7,10,8,
                0xc6d8b8,0.08
            );
        }

        // Ancient shrine
        ellipse(240,132,62,18,0x354c50);

        rect(213,121,54,10,0x69717d);
        rect(220,106,40,17,0x89909a);
        rect(225,102,30,6,0xa0a5a9);

        g.fillStyle(0xb9b5b4);
        g.fillCircle(240,106,7);

        this.shrine = this.add.circle(
            240,104,14,0xe6d4a0,0.06
        ).setDepth(1);

        // Puzzle stones
        this.stones.forEach((stone,index)=> {

            ellipse(
                stone.x,stone.y,
                40,13,0x354c50,0.7
            );

            rect(stone.x-12,stone.y-27,24,29,0x5d6576);
            rect(stone.x-9,stone.y-30,18,3,0x9295a3);
            rect(stone.x-10,stone.y-25,20,23,0x818795);

            const gx = stone.x;
            const gy = stone.y-16;

            if(index===0) {

                g.fillStyle(0xe6d6ad);
                g.fillCircle(gx,gy,5);

                g.fillStyle(0x818795);
                g.fillCircle(gx+3,gy-2,4);
            }

            if(index===1) {
                this.add.star(
                    gx,gy,4,2,6,0xe6d6ad
                );
            }

            if(index===2) {

                g.fillStyle(0xc3d6af);
                g.fillEllipse(gx,gy-1,8,11);

                rect(gx,gy,1,8,0x536758);
            }

            this.stoneLights.push(
                this.add.circle(
                    gx,gy,14,0xf1dca5,0.03
                ).setDepth(2)
            );
        });

        // Animated forest lights
        for(let i=0;i<18;i++) {

            const light = this.add.circle(
                rng.between(12,468),
                rng.between(110,253),
                1,0xe7dca6,0.6
            ).setDepth(12);

            this.tweens.add({
                targets:light,
                x:light.x+rng.between(-15,15),
                y:light.y-10,
                alpha:0.08,
                duration:rng.between(2200,4000),
                yoyo:true,
                repeat:-1,
                ease:'Sine.easeInOut'
            });
        }

        this.player = new Player(this,240,230,{
            minX:15,maxX:465,
            minY:138,maxY:254
        });

        this.companion = new Companion(
            this,240,230
        );

        this.interact = this.input.keyboard!.addKey('E');

        this.add.text(
            18,15,'The Whispering Grove',{
                fontFamily:'Georgia',
                fontSize:'17px',
                color:'#e9ddc9'
            }
        ).setResolution(3);

        this.message = this.add.text(
            18,39,
            this.complete
                ? 'The ancient light has returned.'
                : 'Find the inscription on the ancient shrine.',
            {
                fontFamily:'Georgia',
                fontSize:'10px',
                color:'#c7d4be'
            }
        ).setResolution(3).setDepth(25);

        this.prompt = this.add.text(
            240,258,'',{
                fontSize:'9px',
                color:'#f1dfca',
                backgroundColor:'#293b43',
                padding:{x:4,y:2}
            }
        ).setOrigin(0.5).setResolution(3).setDepth(25);

        this.refreshLights();
    }

    private store() {

        try {
            localStorage.setItem(
                'moonlight-grove-v1',
                JSON.stringify({
                    step:this.step,
                    complete:this.complete
                })
            );
        } catch {
            // Continue without saving.
        }
    }

    private refreshLights() {

        this.stoneLights.forEach((light,index)=> {

            const lit = this.order
                .slice(0,this.step)
                .includes(index);

            light.setAlpha(lit ? 0.33 : 0.03);
        });

        this.shrine.setAlpha(
            this.complete ? 0.45 : 0.06
        );
    }

    update(_time:number,delta:number) {

        this.player.update(delta,(x,y)=> {

            return this.stones.some(stone=>
                Math.abs(x-stone.x)<15 &&
                y>stone.y-25 &&
                y<stone.y
            );
        });

        const x = this.player.sprite.x;
        const y = this.player.sprite.y;

        this.companion.update(
            delta,x,y,undefined,
            ()=>this.player.playPose('petting',1000)
        );

        const exit = Phaser.Math.Distance.Between(
            x,y,240,250
        ) < 15;

        const inscription = Phaser.Math.Distance.Between(
            x,y,240,139
        ) < 20;

        const stone = this.stones.findIndex(stone=>
            Phaser.Math.Distance.Between(
                x,y,stone.x,stone.y+6
            ) < 23
        );

        if(exit) {
            this.prompt.setText('E - Return to meadow');

        } else if(inscription) {
            this.prompt.setText('E - Read inscription');

        } else if(stone>=0) {
            this.prompt.setText(
                'E - Touch the '+this.stones[stone].symbol+' stone'
            );

        } else {
            this.prompt.setText(
                'Follow the whispers of the forest.'
            );
        }

        if(!Phaser.Input.Keyboard.JustDown(this.interact)) return;

        if(exit) {
            this.scene.start('MoonScene',{fromGrove:true});
            return;
        }

        if(inscription) {

            this.message.setText(
                'From leaf and root, to moonlight, then the stars.'
            );

            return;
        }

        if(stone<0 || this.complete) return;

        if(stone===this.order[this.step]) {

            this.step++;

            this.companion.celebrate();

            if(this.step===3) {

                this.complete = true;

                this.message.setText(
                    'Lunar Charm discovered! The grove remembers its light.'
                );

                this.tweens.add({
                    targets:this.shrine,
                    scale:1.6,
                    duration:1500,
                    yoyo:true,
                    repeat:1,
                    ease:'Sine.easeInOut'
                });

            } else {

                this.message.setText(
                    'A stone awakens. '+this.step+'/3'
                );
            }

        } else {

            this.step = 0;

            this.message.setText(
                'The stones fall quiet. Try another sequence.'
            );
        }

        this.refreshLights();
        this.store();
    }
}
