import Phaser from 'phaser';

type CompanionState =
    'following' |
    'exploring' |
    'curious' |
    'sleeping' |
    'celebrating' |
    'affectionate';

export default class Companion {

    private scene: Phaser.Scene;
    private sprite: Phaser.GameObjects.Container;
    private eyes: Phaser.GameObjects.Rectangle[];

    private sleepIcon: Phaser.GameObjects.Text;
    private petKey: Phaser.Input.Keyboard.Key;

    private state: CompanionState = 'following';
    private x: number;
    private y: number;
    private lastX: number;
    private lastY: number;

    private elapsed = 0;
    private idle = 0;
    private specialUntil = 0;
    private indoors: boolean;

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        indoors = false
    ) {

        this.scene = scene;
        this.indoors = indoors;

        this.x = x-15;
        this.y = y-12;

        this.lastX = x;
        this.lastY = y;

        // Original pixel companion artwork
        this.sprite = scene.add.container(this.x,this.y);

        const art = scene.add.graphics();

        // Ears
        art.fillStyle(0x756784);
        art.fillRect(-5,-9,4,7);
        art.fillRect(1,-9,4,7);

        art.fillStyle(0xdac6df);
        art.fillRect(-4,-8,2,6);
        art.fillRect(2,-8,2,6);

        // Soft body
        art.fillStyle(0x756784);
        art.fillRect(-6,-4,12,10);

        art.fillStyle(0xc5afd7);
        art.fillRect(-5,-5,10,10);

        // Face
        art.fillStyle(0xf0dfcb);
        art.fillRect(-4,-2,8,6);

        // Rosy cheeks
        art.fillStyle(0xd8a8b8);
        art.fillRect(-4,1,2,1);
        art.fillRect(2,1,2,1);

        this.eyes = [
            scene.add.rectangle(-2,0,1,2,0x34394d),
            scene.add.rectangle(2,0,1,2,0x34394d)
        ];

        this.sprite.add([art,...this.eyes]);
        this.sprite.setDepth(15);

        this.sleepIcon = scene.add.text(
            this.x+6,this.y-15,'zZ',{
                fontSize:'8px',
                color:'#d9c8df'
            }
        ).setResolution(3)
         .setVisible(false)
         .setDepth(16);

        this.petKey = scene.input.keyboard!.addKey('P');
    }

    restAt(x: number, y: number) {

        this.state = 'sleeping';

        this.x = x;
        this.y = y;

        this.sprite.setPosition(x,y);
        this.sprite.setScale(1.1,0.65);

        this.eyes.forEach(eye => {
            eye.setDisplaySize(2,1);
        });

        this.sleepIcon
            .setPosition(x+6,y-12)
            .setVisible(true);
    }

    wake() {

        this.state = 'following';
        this.idle = 0;
        this.specialUntil = 0;

        this.sprite.setScale(1);

        this.eyes.forEach(eye => {
            eye.setDisplaySize(1,2);
        });

        this.sleepIcon.setVisible(false);
    }

    celebrate() {
        this.state = 'celebrating';
        this.specialUntil = this.elapsed+1600;
        this.heart();
    }

    private heart() {

        const heart = this.scene.add.graphics();

        heart.fillStyle(0xe4b4c7);
        heart.fillRect(-4,-3,3,3);
        heart.fillRect(1,-3,3,3);
        heart.fillRect(-4,0,8,2);
        heart.fillRect(-3,2,6,2);
        heart.fillRect(-2,4,4,1);

        heart.setPosition(this.x,this.y-15);
        heart.setDepth(20);

        this.scene.tweens.add({
            targets:heart,
            y:heart.y-14,
            alpha:0,
            duration:950,
            onComplete:()=>heart.destroy()
        });
    }

    update(
        delta: number,
        px: number,
        py: number,
        curiosity?: {x:number,y:number},
        onPet?: () => void
    ) {

        this.elapsed += delta;

        const movement = Phaser.Math.Distance.Between(
            px,py,this.lastX,this.lastY
        );

        this.lastX = px;
        this.lastY = py;

        this.idle = movement>0.15
            ? 0
            : this.idle+delta;

        // Petting interaction
        if (
            Phaser.Input.Keyboard.JustDown(this.petKey)
            && Phaser.Math.Distance.Between(
                px,py,this.x,this.y
            ) < 32
        ) {
            this.state = 'affectionate';
            onPet?.();
            this.specialUntil = this.elapsed+1500;
            this.heart();
        }

        // Behaviour state machine
        if (this.elapsed >= this.specialUntil) {

            if (movement > 0.15) {
                this.state = 'following';

            } else if (this.idle > 9000) {
                this.state = 'sleeping';

            } else if (this.idle > 2500 && curiosity) {
                this.state = 'curious';

            } else if (this.idle > 2500) {
                this.state = 'exploring';

            } else {
                this.state = 'following';
            }
        }

        const distanceToPlayer = Phaser.Math.Distance.Between(
            px, py, this.x, this.y
        );

        if (!this.indoors && movement > 0.15 && distanceToPlayer > 40) {
            this.state = 'following';
            this.specialUntil = 0;
            this.idle = 0;
        }

        let targetX = px < 40 ? px+16 : px-16;
        let targetY = py-12;
        let bounce = Math.sin(this.elapsed/450)*2;

        switch(this.state) {

            case 'exploring':
                targetX = px+
                    Math.cos(this.elapsed/1800)*18;

                targetY = py-12+
                    Math.sin(this.elapsed/1800)*9;
                break;

            case 'curious':
                if (curiosity) {
                    targetX = curiosity.x-8;
                    targetY = curiosity.y-10;
                }
                break;

            case 'sleeping':
                targetX = px-16;
                targetY = py-4;
                bounce = 0;
                break;

            case 'celebrating':
                bounce = -Math.abs(
                    Math.sin(this.elapsed/100)
                )*9;
                break;

            case 'affectionate':
                targetX = px-10;
                targetY = py-9;
                bounce = -Math.abs(
                    Math.sin(this.elapsed/180)
                )*4;
                break;
        }

        if (this.indoors) {
            targetX = Phaser.Math.Clamp(targetX,54,426);
            targetY = Phaser.Math.Clamp(targetY,110,244);
        }

        if (!this.indoors) {
            const distance = Math.hypot(targetX-px, targetY-py);

            if (distance > 34) {
                targetX = px + (targetX-px) * 34 / distance;
                targetY = py + (targetY-py) * 34 / distance;
            }

            targetX = Phaser.Math.Clamp(
                targetX, 12, this.scene.scale.gameSize.width-12
            );

            targetY = Phaser.Math.Clamp(
                targetY, 20, this.scene.scale.gameSize.height-12
            );
        }

        const followTime = distanceToPlayer > 40 ? 85 : 180;

        const smooth = 1 - Math.exp(
            -Math.min(delta,50)/followTime
        );

        this.x += (targetX-this.x)*smooth;
        this.y += (targetY-this.y)*smooth;

        this.sprite.setPosition(this.x,this.y+bounce);

        const sleepy = this.state === 'sleeping';

        this.eyes.forEach(eye => {
            eye.setDisplaySize(
                sleepy ? 2 : 1,
                sleepy ? 1 : 2
            );
        });

        this.sleepIcon
            .setVisible(sleepy)
            .setPosition(this.x+6,this.y-15);

        this.sprite.setScale(
            1,
            sleepy
                ? 0.9 + Math.sin(this.elapsed/500)*0.03
                : 1
        );
    }
}



