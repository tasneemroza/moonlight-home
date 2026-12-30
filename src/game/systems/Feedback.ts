import Phaser from 'phaser';

export function showFeedback(scene: Phaser.Scene, message: string) {

    const previous = scene.children.getByName('quest-feedback');

    if (previous) previous.destroy();

    const toast = scene.add.text(240, 239, message, {
        fontFamily: 'Arial',
        fontSize: '10px',
        color: '#f1dfca',
        backgroundColor: '#292b40',
        align: 'center',
        padding: {x: 10, y: 6},
        wordWrap: {width: 350}
    })
    .setName('quest-feedback')
    .setOrigin(0.5)
    .setResolution(3)
    .setDepth(60);

    scene.time.delayedCall(2600, () => {
        if (toast.active) toast.destroy();
    });
}
