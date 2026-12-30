import { REQUIRED_STARS } from '../systems/StarQuest';
import Phaser from 'phaser';
import { bindJournal } from './JournalScene';
import { ambience } from '../systems/Ambience';
import Player from '../entities/Player';
import CottageActions from '../systems/CottageActions';
import Companion from '../entities/Companion';

export default class CottageScene extends Phaser.Scene {

    private player!: Player;
    private actions!: CottageActions;
    private companion!: Companion;
    private interact!: Phaser.Input.Keyboard.Key;
    private prompt!: Phaser.GameObjects.Text;
    private dialogue!: Phaser.GameObjects.Text;
    private resting = false;
    private sitting = false;
    private sittingOrigin = {x:251,y:171};
    private sleepPose?: Phaser.GameObjects.Graphics;
    private sleepIcon?: Phaser.GameObjects.Text;
    private sleepOrigin = {x: 108, y: 185};

    constructor() {
        super('CottageScene');
    }

    create() {
        ambience.setIndoors(true);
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

        this.resting = false;
        this.cameras.main.fadeIn(450, 15, 17, 29);

        const g = this.add.graphics();

        const rect = (
            x: number, y: number,
            w: number, h: number,
            color: number
        ) => {
            g.fillStyle(color);
            g.fillRect(x, y, w, h);
        };

        // Background
        rect(0, 0, 480, 270, 0x171b2b);

        // Room shadow
        rect(39, 54, 402, 206, 0x292635);

        // Wooden floor
        rect(45, 100, 390, 153, 0x93786d);

        for (let y = 100; y < 253; y += 9) {
            rect(45, y, 390, 1, 0x74605e);

            for (let x = 45 + (y % 2)*13; x < 435; x += 38) {
                rect(x, y, 1, 9, 0x74605e);
            }
        }

        // Wallpaper
        rect(45, 54, 390, 52, 0xb8a5a2);

        for (let x = 51; x < 435; x += 13) {
            rect(x, 58, 1, 43, 0xa18e95);
        }

        rect(45, 98, 390, 8, 0x66505a);
        rect(45, 54, 390, 5, 0x68535e);

        // Night window
        rect(210, 63, 66, 34, 0x68515c);
        rect(214, 67, 58, 26, 0x252f49);

        g.fillStyle(0xf1ddb8);
        g.fillCircle(257, 76, 6);

        rect(223, 73, 1, 1, 0xe9d9c1);
        rect(236, 84, 1, 1, 0xe9d9c1);
        rect(243, 70, 1, 1, 0xe9d9c1);

        rect(242, 64, 3, 32, 0x947b72);
        rect(211, 80, 64, 2, 0x947b72);

        // Curtains
        rect(207, 63, 9, 36, 0x8c7798);
        rect(271, 63, 9, 36, 0x8c7798);
        rect(205, 62, 77, 3, 0x66515e);

        // Bed frame
        rect(65, 113, 81, 64, 0x66505a);
        rect(69, 117, 73, 54, 0xd8c6b8);
        rect(70, 118, 71, 13, 0xeee0ca);

        // Pillow
        rect(76, 120, 25, 10, 0xf1e3cf);
        rect(77, 129, 25, 2, 0xcbb9b4);

        // Lavender quilt
        rect(70, 134, 71, 37, 0x9c8aab);

        for (let y = 137; y < 170; y += 8) {
            for (let x = 73; x < 139; x += 8) {
                rect(x, y, 3, 3, 0xc4adc5);
                rect(x+1, y+1, 1, 1, 0xe4cdbd);
            }
        }

        rect(65, 171, 81, 6, 0x76565b);

        // Reading desk
        rect(159, 110, 63, 28, 0x6d5358);
        rect(162, 111, 57, 21, 0xb09279);

        // Open journal
        rect(178, 115, 25, 13, 0xf2e0c3);
        rect(190, 115, 1, 13, 0xab9080);

        for (let y = 118; y < 125; y += 3) {
            rect(181, y, 7, 1, 0xb6a090);
            rect(193, y, 7, 1, 0xb6a090);
        }

        // Bookshelf
        rect(367, 108, 48, 65, 0x644d55);

        for (let y = 112; y < 167; y += 18) {
            rect(371, y, 40, 14, 0x403947);

            const bookColors = [
                0xa8a3ba, 0xad806d,
                0x718b7c, 0xc1aa88
            ];

            for (let i = 0; i < 7; i++) {
                rect(
                    373+i*5, y+3,
                    4, 10, bookColors[i%4]
                );
            }
        }

        // Woven central rug
        rect(161, 167, 162, 63, 0x795b77);
        rect(165, 171, 154, 55, 0b101000011000001010010101);
        rect(169, 175, 146, 47, 0x92778d);

        // Repeating folk-inspired diamond pattern
        for (let y = 182; y < 221; y += 13) {
            for (let x = 180; x < 314; x += 17) {
                rect(x, y-3, 2, 2, 0xe0c8b3);
                rect(x-3, y, 2, 2, 0xe0c8b3);
                rect(x+3, y, 2, 2, 0xe0c8b3);
                rect(x, y+3, 2, 2, 0xe0c8b3);
                rect(x, y, 2, 2, 0xdec0c2);
            }
        }

        // Cushioned wooden stool
        rect(244,150,15,12,0x6e555d);
        rect(242,146,19,8,0xa98ca7);
        rect(244,147,15,4,0xc1a6bd);
        rect(245,161,3,4,0x59474f);
        rect(255,161,3,4,0x59474f);

        // Tea table
        g.fillStyle(0x58444c);
        g.fillEllipse(307, 151, 53, 26);

        g.fillStyle(0xb4987d);
        g.fillEllipse(307, 145, 53, 23);

        // Interactive tea objects are created by CottageActions.

        // Potted plants
        for (const [x,y] of [[55,194],[414,205]]) {
            rect(x, y, 12, 12, 0xb18773);
            rect(x+2, y+2, 8, 9, 0x987368);
            rect(x+5, y-14, 2, 14, 0x627c67);
            rect(x-2, y-12, 7, 4, 0x849783);
            rect(x+7, y-9, 7, 4, 0x849783);
            rect(x+3, y-16, 5, 4, 0xa3b193);
        }

        // Doorway leading back to the meadow
        rect(220, 244, 40, 12, 0x554650);
        rect(224, 245, 32, 3, 0xc3ac95);

        // Warm atmospheric light
        this.add.circle(
            333, 77, 29, 0xf4cb91, 0.07
        );

        this.add.circle(
            333, 77, 17, 0xf4cb91, 0.10
        );

        this.add.rectangle(
            333, 77, 8, 12, 0xf3d19c
        );

        // Player
        this.player = new Player(this, 240, 218, {
            minX: 54,
            maxX: 426,
            minY: 111,
            maxY: 248
        });

        this.companion = new Companion(this,240,218,true);
        this.actions = new CottageActions(this);
        this.interact = this.input.keyboard!.addKey('E');

        this.add.text(18, 12, 'A place to call home', {
            fontFamily: 'Georgia',
            fontSize: '15px',
            color: '#f1ddb8'
        }).setResolution(3);

        this.prompt = this.add.text(
            18, 33, 'Explore your cottage.', {
                fontSize: '9px',
                color: '#d8c6cb'
            }
        ).setResolution(3).setDepth(30);

        this.dialogue = this.add.text(
            240, 237, '', {
                fontFamily: 'Georgia',
                fontSize: '10px',
                color: '#f1ddb8',
                backgroundColor: '#34303e',
                padding: {x: 7, y: 4},
                wordWrap: {width: 350}
            }
        ).setOrigin(0.5).setResolution(3).setDepth(30);
    }

    private startRest() {

        if(this.resting) return;

        this.resting = true;

        this.sleepOrigin = {
            x:this.player.sprite.x,
            y:this.player.sprite.y
        };

        this.dialogue.setText('');
        this.prompt.setText('Getting comfortable...');

        this.tweens.add({
            targets:this.player.shadow,
            x:108,
            y:145,
            duration:400
        });

        this.tweens.add({
            targets:this.player.sprite,
            x:108,
            y:145,
            duration:400,
            ease:'Sine.easeInOut',

            onComplete:()=> {

                this.player.sprite.setVisible(false);
                this.player.shadow.setVisible(false);

                const g = this.add.graphics();
                g.setDepth(18);

                this.sleepPose = g;

                // Pillow
                g.fillStyle(0xdac6be);
                g.fillRect(76,123,24,16);

                g.fillStyle(0xf1dfcd);
                g.fillRect(78,123,20,13);

                // Horizontal sleeping body
                g.fillStyle(0x55516b);
                g.fillRect(87,128,40,13);

                g.fillStyle(0xe4d2bf);
                g.fillRect(89,129,36,11);

                // Helmet outline
                g.fillStyle(0x4b465f);
                g.fillRect(80,124,16,15);

                g.fillStyle(0xefdfca);
                g.fillRect(81,125,14,13);

                // Visor
                g.fillStyle(0x7d8fa7);
                g.fillRect(82,128,11,8);

                // Peacefully closed eyes
                g.fillStyle(0x34394d);
                g.fillRect(84,131,3,1);
                g.fillRect(89,131,3,1);

                // Lavender blanket
                g.fillStyle(0x74617e);
                g.fillRect(96,128,33,16);

                g.fillStyle(0xb39cba);
                g.fillRect(97,129,31,14);

                // Embroidered blanket details
                for(let x=100;x<126;x+=6) {
                    g.fillStyle(0xe0c8ce);
                    g.fillRect(x,132,2,2);
                    g.fillRect(x+2,134,2,2);
                }

                g.fillStyle(0xd9bfd1);
                g.fillRect(97,129,31,2);

                // Small exposed hand
                g.fillStyle(0xe4d2bf);
                g.fillRect(93,138,5,3);

                // Floating sleep animation
                this.sleepIcon = this.add.text(
                    90,115,'z Z',{
                        fontFamily:'Georgia',
                        fontSize:'10px',
                        color:'#e4d4e5'
                    }
                ).setResolution(3).setDepth(20);

                this.tweens.add({
                    targets:this.sleepIcon,
                    y:104,
                    alpha:0.2,
                    duration:1800,
                    yoyo:true,
                    repeat:-1,
                    ease:'Sine.easeInOut'
                });

                // Mochi rests at the foot of the bed
                this.companion.restAt(125,155);

                this.prompt.setText(
                    'E - Wake up'
                );
            }
        });
    }

    private wakeUp() {

        if(this.sleepIcon) {
            this.tweens.killTweensOf(this.sleepIcon);
            this.sleepIcon.destroy();
            this.sleepIcon = undefined;
        }

        this.sleepPose?.destroy();
        this.sleepPose = undefined;

        this.player.sprite
            .setPosition(this.sleepOrigin.x,this.sleepOrigin.y)
            .setVisible(true);

        this.player.shadow
            .setPosition(this.sleepOrigin.x,this.sleepOrigin.y)
            .setVisible(true);

        this.companion.wake();

        this.resting = false;

        this.prompt.setText('Feeling refreshed.');

        this.dialogue.setText(
            'Another quiet moment beneath the stars.'
        );

        this.time.delayedCall(2000,()=>{
            this.dialogue.setText('');
        });
    }

    update(_time: number, delta: number) {

        if(this.sitting) {

            this.player.setPose('sitting');

            this.companion.update(
                delta,
                this.player.sprite.x,
                this.player.sprite.y
            );

            this.prompt.setText('E - Stand up');

            if(Phaser.Input.Keyboard.JustDown(this.interact)) {

                this.sitting = false;

                this.player.sprite
                    .setPosition(
                        this.sittingOrigin.x,
                        this.sittingOrigin.y
                    )
                    .setTexture('astronaut-0');

                this.player.shadow.setVisible(true);
            }

            return;
        }

        if(this.resting) {

            if(
                this.sleepPose &&
                Phaser.Input.Keyboard.JustDown(this.interact)
            ) {
                this.wakeUp();
            }

            return;
        }

        if (!this.resting && !this.actions.busy) {
            this.player.update(delta, (x, y) => {

                const bed =
                    x > 62 && x < 149 && y < 177;

                const desk =
                    x > 156 && x < 225 && y < 138;

                const table =
                    x > 279 && x < 335 && y > 134 && y < 159;

                const shelf =
                    x > 364 && x < 418 && y < 173;

                return bed || desk || table || shelf;
            });
        }

        const x = this.player.sprite.x;
        const y = this.player.sprite.y;
        this.companion.update(delta,x,y);

        const near = (tx: number, ty: number) =>
            Phaser.Math.Distance.Between(x,y,tx,ty) < 23;

        if(this.actions.busy) {
            this.player.setPose(this.actions.currentAction === 'reading' ? 'reading' : 'drinking');
            this.prompt.setText(this.actions.prompt);

            if(Phaser.Input.Keyboard.JustDown(this.interact)) {
                this.actions.finish();
                this.dialogue.setText('');
            }

            return;
        }

        let action = '';

        if (near(240,246)) action = 'Leave cottage';
        else if (near(190,143)) action = 'Read journal';
        else if (near(308,166)) action = 'Make tea';
        else if (near(251,165)) action = 'Sit down';
        else if (near(108,186)) action = 'Rest';
        else if (near(390,181)) action = 'Read a book';

        this.prompt.setText(
            action ? 'E - ' + action : 'Explore your cottage.'
        );

        if (!Phaser.Input.Keyboard.JustDown(this.interact)) return;

        if(action === 'Sit down') {

            this.sittingOrigin = {
                x:this.player.sprite.x,
                y:this.player.sprite.y
            };

            this.sitting = true;

            this.player.sprite.setPosition(251,160);
            this.player.shadow.setVisible(false);
            this.player.setPose('sitting');

            return;
        }

        if (action === 'Leave cottage') {
            this.scene.start('MoonScene', {fromCottage: true});
            return;
        }

        if (action === 'Read journal') {
            this.actions.read(x,y,true);
            this.dialogue.setText(
                'Day One: I found ' + REQUIRED_STARS + ' fallen stars. The moon feels a little less lonely.'
            );
        }

        if (action === 'Make tea') {
            this.actions.makeTea(x,y);
            this.dialogue.setText(
                'A warm cup of tea. Everything can wait for a moment.'
            );
        }

        if (action === 'Read a book') {
            this.actions.read(x,y);
            this.dialogue.setText(
                'An old book tells stories about flowers that bloom beneath starlight.'
            );
        }

        if (action === 'Rest') {
            this.startRest();
            return;
        } else {
            this.time.delayedCall(3500, () => {
                this.dialogue.setText('');
            });
        }
    }
}









