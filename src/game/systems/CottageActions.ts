import Phaser from 'phaser';

type Action = 'none' | 'reading' | 'tea';

export default class CottageActions {

    private scene: Phaser.Scene;

    private action: Action = 'none';
    private ready = false;

    private kettle: Phaser.GameObjects.Graphics;
    private cup: Phaser.GameObjects.Graphics;
    private book: Phaser.GameObjects.Container;
    private page: Phaser.GameObjects.Rectangle;

    private bookOrigin = {x: 390, y: 145};

    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        // Movable teapot
        this.kettle = scene.add.graphics();

        this.kettle.fillStyle(0xd9c8bf);
        this.kettle.fillRect(-6,-3,12,8);
        this.kettle.fillRect(-4,-5,8,2);
        this.kettle.fillRect(6,-2,4,2);

        this.kettle.lineStyle(1,0xc3aea6);
        this.kettle.strokeRect(-9,-2,4,5);

        this.kettle.fillStyle(0x9d8587);
        this.kettle.fillRect(-2,-6,4,1);

        this.kettle.setPosition(300,141).setDepth(4);

        this.cup = scene.add.graphics();
        this.drawCup(false);
        this.cup.setPosition(319,145).setDepth(4);

        // Open book with moving page
        const bookArt = scene.add.graphics();

        bookArt.fillStyle(0x735b77);
        bookArt.fillRect(-8,-5,16,11);

        bookArt.fillStyle(0xf1dfbc);
        bookArt.fillRect(-7,-5,7,9);
        bookArt.fillRect(1,-5,6,9);

        bookArt.fillStyle(0xa58b81);
        bookArt.fillRect(0,-5,1,9);

        for(let y=-3;y<3;y+=2) {
            bookArt.fillRect(-6,y,4,1);
            bookArt.fillRect(2,y,4,1);
        }

        this.page = scene.add.rectangle(
            0,-1,6,8,0xf5e7cc
        ).setOrigin(0,0.5).setVisible(false);

        this.book = scene.add.container(
            0,0,[bookArt,this.page]
        );

        this.book.setDepth(17).setVisible(false);
    }

    get currentAction() {
        return this.action;
    }

    get busy() {
        return this.action !== 'none';
    }

    get prompt() {
        if(this.action === 'reading') {
            return this.ready
                ? 'E - Put the book back'
                : 'Picking up the book...';
        }

        return this.ready
            ? 'E - Return the cup'
            : 'Preparing warm tea...';
    }

    private drawCup(filled:boolean) {

        this.cup.clear();

        this.cup.fillStyle(0xe4cfc0);
        this.cup.fillRect(-4,-3,7,6);

        this.cup.fillStyle(
            filled ? 0xb78557 : 0xb7aba8
        );

        this.cup.fillRect(-3,-3,5,1);

        this.cup.lineStyle(1,0xe4cfc0);
        this.cup.strokeRect(3,-2,3,3);

        this.cup.fillStyle(0xb99d94);
        this.cup.fillRect(-3,3,6,1);
    }

    read(
        playerX:number,
        playerY:number,
        journal = false
    ) {

        if(this.busy) return;

        this.action = 'reading';
        this.ready = false;

        this.bookOrigin = journal
            ? {x:190,y:120}
            : {x:390,y:145};

        this.book.setPosition(
            this.bookOrigin.x,
            this.bookOrigin.y
        ).setVisible(true);

        this.scene.tweens.add({
            targets:this.book,
            x:playerX+5,
            y:playerY-8,
            duration:450,
            ease:'Sine.easeInOut',

            onComplete:()=> {
                this.ready = true;

                this.page.setVisible(true);

                this.scene.tweens.add({
                    targets:this.page,
                    scaleX:0.1,
                    duration:700,
                    yoyo:true,
                    repeat:-1,
                    repeatDelay:1800
                });
            }
        });
    }

    makeTea(playerX:number,playerY:number) {

        if(this.busy) return;

        this.action = 'tea';
        this.ready = false;

        // Lift and tilt the teapot
        this.scene.tweens.add({
            targets:this.kettle,
            x:309,
            y:132,
            angle:35,
            duration:550,
            ease:'Sine.easeInOut',

            onComplete:()=> {

                // Animated tea droplets
                this.scene.time.addEvent({
                    delay:110,
                    repeat:6,

                    callback:()=> {

                        const drop = this.scene.add.rectangle(
                            317,137,1,3,0xc49668
                        ).setDepth(18);

                        this.scene.tweens.add({
                            targets:drop,
                            y:143,
                            duration:180,
                            onComplete:()=>drop.destroy()
                        });
                    }
                });

                this.scene.time.delayedCall(1000,()=> {

                    this.drawCup(true);

                    // Return teapot to table
                    this.scene.tweens.add({
                        targets:this.kettle,
                        x:300,
                        y:141,
                        angle:0,
                        duration:400,

                        onComplete:()=> {

                            // Pick up the cup
                            this.cup.setDepth(17);

                            this.scene.tweens.add({
                                targets:this.cup,
                                x:playerX+6,
                                y:playerY-9,
                                duration:500,
                                ease:'Sine.easeInOut',

                                onComplete:()=> {

                                    this.ready = true;

                                    // Rise gently toward visor
                                    this.scene.tweens.add({
                                        targets:this.cup,
                                        y:playerY-13,
                                        duration:500,
                                        yoyo:true
                                    });
                                }
                            });
                        }
                    });
                });
            }
        });
    }

    finish() {

        if(!this.ready) return;

        this.ready = false;

        if(this.action === 'reading') {

            this.scene.tweens.killTweensOf(this.page);
            this.page.setVisible(false);

            this.scene.tweens.add({
                targets:this.book,
                x:this.bookOrigin.x,
                y:this.bookOrigin.y,
                duration:350,

                onComplete:()=> {
                    this.book.setVisible(false);
                    this.action = 'none';
                }
            });
        }

        if(this.action === 'tea') {

            this.scene.tweens.killTweensOf(this.cup);

            this.scene.tweens.add({
                targets:this.cup,
                x:319,
                y:145,
                duration:400,

                onComplete:()=> {
                    this.drawCup(false);
                    this.cup.setDepth(4);
                    this.action = 'none';
                }
            });
        }
    }
}

