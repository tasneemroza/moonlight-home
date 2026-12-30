import Phaser from 'phaser';

type Pose = 'reading' | 'drinking' | 'watering' | 'petting' | 'sitting';

export default class Player {
    sprite: Phaser.GameObjects.Image;
    shadow: Phaser.GameObjects.Ellipse;

    private keys: Record<string, Phaser.Input.Keyboard.Key>;
    private elapsed = 0;
    private timedPose?: Pose;
    private poseRemaining = 0;
    private bounds = { minX: 14, maxX: 466, minY: 178, maxY: 257 };

    constructor(scene: Phaser.Scene, x: number, y: number, bounds = { minX: 14, maxX: 466, minY: 178, maxY: 257 }) {
        this.bounds = {
            minX: Math.max(bounds.minX, 18),
            maxX: Math.min(bounds.maxX, scene.scale.gameSize.width - 18),
            minY: Math.max(bounds.minY, 24),
            maxY: Math.min(bounds.maxY, scene.scale.gameSize.height - 14)
        };

        x = Phaser.Math.Clamp(x, this.bounds.minX, this.bounds.maxX);
        y = Phaser.Math.Clamp(y, this.bounds.minY, this.bounds.maxY);

        const pixels = [
            '......oooo......',
            '....ooccccoo....',
            '...occcccccco...',
            '..occcccccccco..',
            '..ocddddddddco..',
            '.ocdvvvvvvvvdco.',
            '.ocdvvvvvvvvdco.',
            '.ocdvavvvavvdco.',
            '.ocdvvvvvvvvdco.',
            '..ocddddddddco..',
            '...occcccccco...',
            '....oolllloo....',
            '...ollllllllo...',
            '..occlllccccco..',
            '..occcccccccco..',
            '..occbccbcccco..',
            '...occcccccco...',
            '....occcccco....',
            '....oooooooo....'
        ];

        const palette: Record<string, string> = {
            o: '#33354e',
            c: '#efdfc4',
            d: '#aaa6c1',
            v: '#354765',
            a: '#c4e6ed',
            l: '#b7a0d4',
            b: '#85869e'
        };

        const feet = [
            [5, 9],
            [4, 10],
            [6, 8]
        ];

        for (let frame = 0; frame < 3; frame++) {
            const name = 'astronaut-' + frame;

            if (scene.textures.exists(name)) continue;

            const texture = scene.textures.createCanvas(name, 16, 23);

            if (!texture) continue;

            const ctx = texture.getContext();

            pixels.forEach((row, py) => {
                [...row].forEach((pixel, px) => {
                    if (pixel !== '.') {
                        ctx.fillStyle = palette[pixel];
                        ctx.fillRect(px, py, 1, 1);
                    }
                });
            });

            feet[frame].forEach((px) => {
                ctx.fillStyle = '#aaa6c1';
                ctx.fillRect(px, 19, 3, 3);

                ctx.fillStyle = '#33354e';
                ctx.fillRect(px, 22, 3, 1);
            });

            texture.refresh();
        }

        // Dedicated character action frames
        const poses: Pose[] = [
            'reading',
            'drinking',
            'watering',
            'petting',
            'sitting'
        ];

        poses.forEach(pose => {

            for(let frame=0;frame<2;frame++) {

                const name = 'astronaut-'+pose+'-'+frame;

                if(scene.textures.exists(name)) continue;

                const texture = scene.textures.createCanvas(
                    name,24,23
                );

                if(!texture) continue;

                const ctx = texture.getContext();

                ctx.translate(4,0);

                const lowered =
                    pose === 'sitting' || pose === 'petting';

                const offset = lowered ? 2 : 0;

                pixels.forEach((row,py)=> {
                    [...row].forEach((pixel,px)=> {
                        if(pixel !== '.') {
                            ctx.fillStyle = palette[pixel];
                            ctx.fillRect(px,py+offset,1,1);
                        }
                    });
                });

                function pixel(
                    x:number,y:number,
                    w:number,h:number,color:string
                ) {
                    ctx.fillStyle = color;
                    ctx.fillRect(x,y,w,h);
                }

                // Legs and boots
                if(lowered) {
                    pixel(3,19,4,3,'#aaa6c1');
                    pixel(9,19,4,3,'#aaa6c1');

                    pixel(2,22,6,1,'#33354e');
                    pixel(9,22,6,1,'#33354e');
                } else {
                    pixel(5,19,3,3,'#aaa6c1');
                    pixel(9,19,3,3,'#aaa6c1');

                    pixel(5,22,3,1,'#33354e');
                    pixel(9,22,3,1,'#33354e');
                }

                // Arms holding a book
                if(pose === 'reading') {
                    pixel(2,13,3,5,'#aaa6c1');
                    pixel(11,13,3,5,'#aaa6c1');
                    pixel(4,16+frame,3,2,'#efdfc4');
                    pixel(9,16+frame,3,2,'#efdfc4');
                }

                // Raised cup-holding arm
                if(pose === 'drinking') {
                    pixel(12,12,3,4,'#aaa6c1');
                    pixel(14,9+frame,3,5,'#efdfc4');
                    pixel(14,8+frame,2,2,'#aaa6c1');
                }

                // Extended arm and watering can
                if(pose === 'watering') {
                    pixel(13,13,4,3,'#efdfc4');

                    pixel(16,12,5,5,'#819d99');
                    pixel(17,11,3,1,'#c0d0c4');
                    pixel(20,13,3,1,'#819d99');

                    if(frame===1) {
                        pixel(22,15,1,2,'#b4dce4');
                        pixel(20,18,1,2,'#b4dce4');
                        pixel(18,20,1,1,'#b4dce4');
                    }
                }

                // Kneeling with hand extended
                if(pose === 'petting') {
                    pixel(12,15,4,3,'#aaa6c1');
                    pixel(15,17-frame,4,2,'#efdfc4');
                    pixel(18,16-frame,2,2,'#efdfc4');
                }

                // Relaxed seated hands
                if(pose === 'sitting') {
                    pixel(4,17,3,2,'#aaa6c1');
                    pixel(9,17,3,2,'#aaa6c1');
                }

                texture.refresh();
            }
        });

        this.shadow = scene.add.ellipse(
            x, y, 17, 5, 0x26263d, 0.4
        );

        this.sprite = scene.add.image(
            x, y, 'astronaut-0'
        ).setOrigin(0.5, 1);

        this.shadow.setDepth(10);
        this.sprite.setDepth(11);

        this.keys = scene.input.keyboard!.addKeys(
            'W,A,S,D,UP,DOWN,LEFT,RIGHT'
        ) as Record<string, Phaser.Input.Keyboard.Key>;
    }

    setPose(pose:Pose) {

        const frame =
            Math.floor(performance.now()/400)%2;

        this.sprite.setFlipX(false);

        this.sprite.setTexture(
            'astronaut-'+pose+'-'+frame
        );
    }

    playPose(pose:Pose,duration:number) {
        this.timedPose = pose;
        this.poseRemaining = duration;
        this.setPose(pose);
    }

    update(
        delta: number,
        blocked: (x: number, y: number) => boolean
    ) {
        if(this.timedPose && this.poseRemaining>0) {

            this.poseRemaining -= delta;
            this.setPose(this.timedPose);

            if(this.poseRemaining<=0) {
                this.timedPose = undefined;
                this.sprite.setTexture('astronaut-0');
            }

            return;
        }

        let dx = 0;
        let dy = 0;

        if (this.keys.A.isDown || this.keys.LEFT.isDown) dx--;
        if (this.keys.D.isDown || this.keys.RIGHT.isDown) dx++;
        if (this.keys.W.isDown || this.keys.UP.isDown) dy--;
        if (this.keys.S.isDown || this.keys.DOWN.isDown) dy++;

        const moving = dx !== 0 || dy !== 0;

        if (moving) {
            const length = Math.hypot(dx, dy);
            const speed = 66 * Math.min(delta, 50) / 1000;

            const nx = Phaser.Math.Clamp(
                this.sprite.x + dx / length * speed, this.bounds.minX, this.bounds.maxX
            );

            const ny = Phaser.Math.Clamp(
                this.sprite.y + dy / length * speed, this.bounds.minY, this.bounds.maxY
            );

            if (!blocked(nx, this.sprite.y)) this.sprite.x = nx;
            if (!blocked(this.sprite.x, ny)) this.sprite.y = ny;

            if (dx !== 0) this.sprite.setFlipX(dx < 0);

            this.elapsed += delta;

            this.sprite.setTexture(
                'astronaut-' +
                (1 + Math.floor(this.elapsed / 150) % 2)
            );
        } else {
            this.sprite.setTexture('astronaut-0');
        }

        this.shadow.setPosition(this.sprite.x, this.sprite.y);
    }
}



