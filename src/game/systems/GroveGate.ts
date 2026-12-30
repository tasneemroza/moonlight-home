import { showFeedback } from './Feedback';
import Phaser from 'phaser';

export default class GroveGate {

    private scene: Phaser.Scene;
    private key: Phaser.Input.Keyboard.Key;
    private prompt: Phaser.GameObjects.Text;
    private light: Phaser.GameObjects.Arc;

    constructor(scene:Phaser.Scene) {

        this.scene = scene;

        const gate = scene.add.graphics().setDepth(3);

        gate.fillStyle(0x444758);
        gate.fillRect(444,202,5,21);
        gate.fillRect(464,202,5,21);
        gate.fillRect(448,198,17,5);

        gate.fillStyle(0x8c839d);
        gate.fillRect(446,202,2,18);
        gate.fillRect(466,202,2,18);
        gate.fillRect(448,198,16,2);

        this.light = scene.add.circle(
            456,205,4,0xe9d5a5,0.2
        ).setDepth(4);

        this.prompt = scene.add.text(
            469,189,'Whispering Grove',{
                fontFamily:'Georgia',
                fontSize:'9px',
                color:'#eee2cf',
                backgroundColor:'#343442',
                padding:{x:3,y:2}
            }
        ).setOrigin(1,0).setResolution(3).setDepth(25);

        this.key = scene.input.keyboard!.addKey('E');
    }

    update(px:number,py:number,unlocked:boolean) {

        const nearby = Phaser.Math.Distance.Between(
            px,py,456,224
        ) < 23;

        this.light.setAlpha(unlocked ? 0.9 : 0.2);

        if (nearby && !unlocked &&
            Phaser.Input.Keyboard.JustDown(this.key)) {

            showFeedback(this.scene,
                'Grove locked. Restore the cottage lantern first.');
        }

        this.prompt.setText(
            nearby
                ? unlocked
                    ? 'E - Enter the grove'
                    : 'Restore the cottage lantern first'
                : 'Whispering Grove'
        );

        if(
            nearby &&
            unlocked &&
            Phaser.Input.Keyboard.JustDown(this.key)
        ) {
            this.scene.scene.start('GroveScene');
        }
    }
}

