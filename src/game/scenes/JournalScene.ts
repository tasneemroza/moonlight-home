import { REQUIRED_STARS } from '../systems/StarQuest';
import Phaser from 'phaser';

type Tab = 'inventory' | 'journal';

export function bindJournal(scene:Phaser.Scene) {

    const open = (tab:Tab) => {

        if(scene.scene.isPaused()) return;
        if(scene.scene.isActive('JournalScene')) return;

        scene.scene.launch('JournalScene',{
            parent:scene.sys.settings.key,
            tab
        });

        scene.scene.pause();
    };

    const inventory = ()=>open('inventory');
    const journal = ()=>open('journal');

    scene.input.keyboard!.on('keydown-I',inventory);
    scene.input.keyboard!.on('keydown-J',journal);

    scene.events.once(
        Phaser.Scenes.Events.SHUTDOWN,
        ()=>{
            scene.input.keyboard?.off('keydown-I',inventory);
            scene.input.keyboard?.off('keydown-J',journal);
        }
    );
}

export default class JournalScene extends Phaser.Scene {

    private parentScene = 'MoonScene';
    private tab:Tab = 'inventory';

    private content!: Phaser.GameObjects.Container;
    private readyAt = 0;

    private keys!: Record<string,Phaser.Input.Keyboard.Key>;

    constructor() {
        super('JournalScene');
    }

    create(data:{parent?:string,tab?:Tab} = {}) {

        this.parentScene = data.parent || 'MoonScene';
        this.tab = data.tab || 'inventory';

        this.readyAt = this.time.now+200;

        // Dim the game behind the open notebook
        this.add.rectangle(
            240,135,480,270,0x10131e,0.65
        );

        // Notebook cover and shadows
        const book = this.add.graphics();

        book.fillStyle(0x302936,0.8);
        book.fillRoundedRect(35,32,412,213,5);

        book.fillStyle(0x776176);
        book.fillRoundedRect(30,26,420,214,5);

        // Two paper pages
        book.fillStyle(0xe4d4b8);
        book.fillRoundedRect(36,31,201,203,3);

        book.fillStyle(0xefdcc0);
        book.fillRoundedRect(241,31,203,203,3);

        book.fillStyle(0xa58c83);
        book.fillRect(237,34,4,197);

        // Fine page borders
        book.lineStyle(1,0xc3ac98);

        book.strokeRect(44,59,184,165);
        book.strokeRect(249,59,187,165);

        // Small corner details
        book.fillStyle(0xa48b9b);

        for(const [x,y] of [
            [46,61],[221,61],
            [46,217],[221,217],
            [251,61],[429,61],
            [251,217],[429,217]
        ]) {
            book.fillRect(x,y,4,2);
            book.fillRect(x,y,2,4);
        }

        // Navigation tabs
        this.add.text(49,39,'Inventory',{
            fontFamily:'Georgia',
            fontSize:'12px',
            color:'#5d4b60'
        }).setResolution(3)
          .setInteractive({useHandCursor:true})
          .on('pointerdown',()=>{
              this.tab='inventory';
              this.renderPage();
          });

        this.add.text(257,39,'Adventure Journal',{
            fontFamily:'Georgia',
            fontSize:'12px',
            color:'#5d4b60'
        }).setResolution(3)
          .setInteractive({useHandCursor:true})
          .on('pointerdown',()=>{
              this.tab='journal';
              this.renderPage();
          });

        this.add.text(426,35,'X',{
            fontSize:'12px',
            color:'#78576a'
        }).setInteractive({useHandCursor:true})
          .on('pointerdown',()=>this.close());

        this.content = this.add.container(0,0);

        this.keys = this.input.keyboard!.addKeys(
            'I,J,ESC'
        ) as Record<string,Phaser.Input.Keyboard.Key>;

        this.add.text(
            240,249,'I - Inventory   J - Journal   Esc - Close',
            {
                fontSize:'9px',
                color:'#f1dfca'
            }
        ).setOrigin(0.5).setResolution(3);

        this.renderPage();
    }

    private getProgress() {

        let collected = 0;
        let restored = false;
        let flowers = 0;
        let planted = 0;
        let lunarCharm = false;
        let homecoming = false;

        try {

            const meadow = JSON.parse(
                localStorage.getItem('moonlight-meadow-v1') || '{}'
            );

            const garden = JSON.parse(
                localStorage.getItem('moonlight-garden-v1') || '{}'
            );

            collected = Array.isArray(meadow.collected)
                ? meadow.collected.length : 0;

            restored = meadow.restored === true;
            lunarCharm = JSON.parse(localStorage.getItem('moonlight-grove-v1') || '{}').complete === true;
            homecoming = JSON.parse(localStorage.getItem('moonlight-homecoming-v1') || '{}').complete === true;

            flowers = Number.isFinite(garden.flowers)
                ? Math.max(0,garden.flowers) : 0;

            planted = Array.isArray(garden.plots)
                ? garden.plots.filter(
                    (plot:{stage:string})=>plot.stage !== 'empty'
                ).length
                : 0;

        } catch {
            // Display default progress.
        }

        return {collected,restored,flowers,planted,lunarCharm,homecoming};
    }

    private write(
        x:number,
        y:number,
        value:string,
        size=10,
        heading=false
    ) {

        const text = this.add.text(x,y,value,{
            fontFamily:heading ? 'Georgia' : 'Arial',
            fontSize:size+'px',
            color:heading ? '#624c63' : '#65585d',
            lineSpacing:3,
            wordWrap:{width:165}
        }).setResolution(3);

        this.content.add(text);
    }

    private renderPage() {

        this.content.removeAll(true);

        const progress = this.getProgress();

        const underline = this.add.graphics();

        underline.fillStyle(0xa18a9a);

        underline.fillRect(
            this.tab==='inventory' ? 49 : 257,
            54,
            this.tab==='inventory' ? 52 : 99,
            1
        );

        this.content.add(underline);

        if(this.tab==='inventory') {

            this.write(55,70,'My belongings',14,true);

            // Star icon
            const star = this.add.star(
                67,105,4,3,7,0xc69b54
            );

            this.content.add(star);

            this.write(83,95,'Fallen stars',11,true);

            this.write(
                83,109,
                'Available: '+(
                    progress.restored ? 0 : progress.collected
                )
            );

            // Moonflower illustration
            const flower = this.add.graphics();

            flower.fillStyle(0x799381);
            flower.fillRect(67,146,2,13);
            flower.fillRect(62,153,6,2);

            flower.fillStyle(0xb39acb);
            flower.fillRect(62,138,12,5);
            flower.fillRect(66,134,5,12);

            flower.fillStyle(0xd6ac6c);
            flower.fillRect(67,139,3,3);

            this.content.add(flower);

            this.write(83,135,'Moonflowers',11,true);
            this.write(83,149,'Harvested: '+progress.flowers);

            this.write(55,177,'Seed pouch',11,true);

            this.write(
                55,192,
                progress.restored
                    ? 'Garden seeds available.'
                    : 'Unlock the moon garden first.'
            );

            this.write(260,70,'Discoveries',14,true);
            this.write(
                260,190,
                progress.lunarCharm
                    ? 'Lunar Charm: Discovered'
                    : 'Lunar Charm: Undiscovered'
            );


            this.write(
                260,98,
                'Fallen stars discovered: '+progress.collected+' / '+REQUIRED_STARS
            );

            this.write(
                260,132,
                progress.restored
                    ? 'Cottage lantern: Restored'
                    : 'Cottage lantern: Unlit'
            );

            this.write(
                260,166,
                'Active garden plants: '+progress.planted+' / 3'
            );

        } else {

            this.write(55,70,'Day One',15,true);

            this.write(
                55,96,
                'I arrived on a quiet moon. Everything was unfamiliar, yet somehow peaceful.'
            );

            this.write(
                55,148,
                progress.restored
                    ? REQUIRED_STARS + ' fallen stars brought light back to our cottage.'
                    : 'I need to find ' + REQUIRED_STARS + ' fallen stars to restore the old lantern.'
            );

            this.write(55,200,'Mochi, my little companion.',10,true);

            this.write(260,70,'A small home',14,true);

            this.write(
                260,98,
                progress.restored
                    ? 'The cottage is warm again. Perhaps this forgotten place can become home.'
                    : 'One day, I hope to make this moon feel like home.'
            );

            this.write(
                260,151,
                'Moonflowers harvested: '+progress.flowers
            );

            this.write(
                260,181,
                progress.homecoming ? 'The sanctuary has awakened. I finally have a place to call home.' : progress.flowers>0
                    ? 'The garden is slowly coming to life.'
                    : 'There are still little wonders waiting to be discovered.'
            );
        }
    }

    private close() {

        this.scene.resume(this.parentScene);
        this.scene.stop();
    }

    update() {

        if(this.time.now<this.readyAt) return;

        if(Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
            this.close();
            return;
        }

        if(Phaser.Input.Keyboard.JustDown(this.keys.I)) {

            if(this.tab==='inventory') {
                this.close();
            } else {
                this.tab='inventory';
                this.renderPage();
            }
        }

        if(Phaser.Input.Keyboard.JustDown(this.keys.J)) {

            if(this.tab==='journal') {
                this.close();
            } else {
                this.tab='journal';
                this.renderPage();
            }
        }
    }
}



