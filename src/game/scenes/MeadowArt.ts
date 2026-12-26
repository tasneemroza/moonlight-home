import Phaser from 'phaser';

export function drawMeadow(scene: Phaser.Scene) {

    const g = scene.add.graphics();

    const rng = new Phaser.Math.RandomDataGenerator([
        'moonlight-art'
    ]);

    function rect(
        x: number, y: number,
        w: number, h: number,
        color: number, alpha = 1
    ) {
        g.fillStyle(color, alpha);
        g.fillRect(x, y, w, h);
    }

    function ellipse(
        x: number, y: number,
        w: number, h: number,
        color: number, alpha = 1
    ) {
        g.fillStyle(color, alpha);
        g.fillEllipse(x, y, w, h);
    }

    function polygon(points: number[][], color: number) {
        g.fillStyle(color);
        g.fillPoints(
            points.map(([x, y]) => ({x, y})),
            true
        );
    }

    // Distant rolling hills
    polygon([
        [0,150],[0,119],[20,107],[41,98],
        [63,94],[85,103],[111,120],
        [140,132],[170,119],[199,100],
        [216,94],[239,104],[260,122],
        [282,134],[305,117],[334,96],
        [354,91],[374,103],[398,125],
        [430,115],[456,104],[480,118],
        [480,270],[0,270]
    ], 0x30374f);

    polygon([
        [0,153],[0,139],[35,129],[66,133],
        [101,147],[137,137],[170,131],
        [202,137],[240,150],[276,138],
        [309,131],[342,143],[381,136],
        [420,124],[452,131],[480,143],
        [480,270],[0,270]
    ], 0x484b65);

    // Distant mist
    ellipse(100, 145, 210, 8, 0xaaa1c2, 0.06);
    ellipse(356, 151, 245, 7, 0xaaa1c2, 0.08);

    // Meadow base
    rect(0, 158, 480, 112, 0x4e5e69);

    ellipse(236, 218, 470, 115, 0x606e79);
    ellipse(260, 234, 280, 69, 0x697882, 0.65);

    // Small ground patches
    for (let i = 0; i < 145; i++) {
        const x = rng.between(0, 480);
        const y = rng.between(162, 270);

        rect(
            x, y,
            rng.between(2, 7), 1,
            rng.pick([
                0x7d8590,
                0x414f60,
                0x89949a,
                0x52636c
            ]),
            0.6
        );
    }

    // Winding stone path
    polygon([
        [338,204],[358,204],[356,220],
        [330,232],[286,238],[246,253],
        [216,270],[148,270],[208,248],
        [264,225],[317,217]
    ], 0xa39b98);

    polygon([
        [343,208],[351,210],[349,220],
        [320,229],[278,238],[232,255],
        [208,270],[188,270],[224,250],
        [274,231],[330,218]
    ], 0xb9ada3);

    for (let i = 0; i < 40; i++) {
        const t = rng.realInRange(0, 1);

        rect(
            346 - t * 155 + rng.between(-5, 5),
            207 + t * 60,
            rng.between(2, 5), 1,
            0x827b80,
            0.5
        );
    }

    // Organic moon pond
    polygon([
        [43,214],[49,205],[62,198],
        [82,195],[105,198],[123,205],
        [135,218],[125,228],[109,235],
        [81,237],[61,231],[46,224]
    ], 0x3f5064);

    polygon([
        [49,214],[57,205],[78,201],
        [101,201],[119,207],[129,217],
        [118,227],[100,231],[77,232],
        [57,224]
    ], 0x638497);

    ellipse(88, 215, 54, 18, 0x8baab6, 0.32);

    // Reflected moonlight
    for (let i = 0; i < 16; i++) {
        rect(
            rng.between(67, 110),
            rng.between(208, 225),
            rng.between(2, 8), 1,
            0xc1d1d2, 0.4
        );
    }

    // Animated water ripples
    for (let i = 0; i < 5; i++) {
        const ripple = scene.add.rectangle(
            64 + i * 12,
            207 + (i % 3) * 7,
            9, 1,
            0xd1dfd9, 0.35
        ).setDepth(1);

        scene.tweens.add({
            targets: ripple,
            scaleX: 1.8,
            alpha: 0.08,
            duration: 1800 + i * 170,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    // Detailed evergreen trees
    function pine(x: number, y: number, size: number) {

        ellipse(x, y, size * 0.8, 5, 0x263e48, 0.4);

        rect(x - 2, y - size * 0.6, 4, size * 0.6, 0x655855);

        for (let i = 0; i < 4; i++) {
            const w = size * (0.25 + i * 0.18);
            const ty = y - size + i * size * 0.15;

            polygon([
                [x,ty-3],
                [x-w/2,ty+size*0.32],
                [x+w/2,ty+size*0.32]
            ], 0x344c55);

            polygon([
                [x,ty-3],
                [x-w/2+2,ty+size*0.27],
                [x+2,ty+size*0.22]
            ], 0x688780);

            rect(
                x - w / 3, ty + size * 0.23,
                4, 1, 0x9ca9a2
            );
        }
    }

    [
        [12,171,43],[34,176,32],
        [141,167,35],[157,175,27],
        [250,173,39],[267,176,25],
        [442,173,43],[466,176,34]
    ].forEach(([x,y,size]) => pine(x,y,size));

    // Wildflowers
    for (let i = 0; i < 75; i++) {
        const x = rng.between(8, 472);
        const y = rng.between(177, 253);

        if (x > 38 && x < 139 && y > 193 && y < 240) continue;
        if (x > 285 && x < 407 && y < 218) continue;
        if (x > 150 && x < 359 && y > 225) continue;

        rect(x, y - 5, 1, 6, 0x799486);
        rect(x - 2, y - 2, 3, 1, 0x566e65);

        const petal = rng.pick([
            0xc2acd6, 0xdcc0b6,
            0xd7d8c3, 0x9eaaca
        ]);

        rect(x - 1, y - 8, 3, 4, petal);
        rect(x - 2, y - 7, 5, 2, petal);
        rect(x, y - 6, 1, 1, 0xf0d4a0);
    }

    // Cottage shadow and warm surroundings
    ellipse(348, 209, 113, 24, 0x293d4d, 0.5);

    ellipse(348, 207, 100, 41, 0xd9b78c, 0.06);

    // Foundation
    rect(305, 201, 85, 8, 0x777079);

    for (let x = 308; x < 389; x += 9) {
        rect(x, 202, 7, 5, 0x96909a);
    }

    // Cottage walls
    rect(307, 151, 81, 52, 0x75635f);
    rect(310, 154, 75, 48, 0xbdad99);

    for (let y = 158; y < 202; y += 6) {
        rect(311, y, 73, 1, 0x93806f);
        rect(311, y+1, 73, 1, 0xcebca5);
    }

    rect(307, 154, 4, 49, 0x8a7167);
    rect(384, 154, 4, 49, 0x8a7167);

    // Mauve shingle roof
    polygon([
        [297,153],[348,119],
        [397,153]
    ], 0x55495e);

    for (let row = 0; row < 7; row++) {

        const y = 123 + row * 4;
        const half = 4 + row * 6.5;

        rect(
            348-half, y,
            half*2, 3,
            row % 2 === 0 ? 0x82718a : 0x71627f
        );

        for (let x = 350-half; x < 346+half; x += 7) {
            rect(x + (row % 2) * 2, y, 1, 3, 0x514b64);
        }
    }

    rect(297, 151, 101, 4, 0x443d52);
    rect(299, 150, 97, 1, 0xab96aa);

    // Chimney and brick detail
    rect(370, 115, 11, 23, 0x896e68);
    rect(368, 113, 15, 3, 0xb49b85);

    for (let y = 118; y < 137; y += 5) {
        rect(370, y, 11, 1, 0x6d5860);
    }

    // Windows with glowing light
    for (const x of [318, 364]) {
        ellipse(x+7, 173, 25, 30, 0xf1c98b, 0.09);

        rect(x-2, 162, 19, 20, 0x78615d);
        rect(x, 164, 15, 16, 0x4b434f);
        rect(x+2, 166, 11, 12, 0xf1d6a5);

        rect(x+2, 166, 11, 4, 0xffe6b5);
        rect(x+7, 164, 1, 16, 0x78615d);
        rect(x, 171, 15, 1, 0x78615d);

        rect(x-3, 181, 21, 4, 0x74605b);

        for (let k = 0; k < 4; k++) {
            rect(x+k*4,179,2,4,0x587467);
            rect(x+k*4-1,177,4,2,0xd3a8c0);
        }
    }

    // Door and brass handle
    rect(336,175,24,29,0x645257);
    rect(339,178,18,26,0x846d67);
    rect(342,180,12,10,0x947b6d);
    rect(342,192,12,9,0x947b6d);
    rect(353,192,2,2,0xe3c991);

    // Little stone doorstep
    rect(334,204,29,4,0xb4a6a0);
    rect(330,208,37,2,0x90888c);

    // Alpana-inspired floral decoration
    const cx = 348;
    const cy = 216;

    ellipse(cx,cy,20,10,0xe7d9ca,0.12);

    rect(cx-1,cy-1,3,3,0xe7d9ca);

    for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;

        const x = Math.round(cx + Math.cos(angle)*7);
        const y = Math.round(cy + Math.sin(angle)*4);

        rect(x,y,2,1,0xe7d9ca);
    }

    // Foreground grasses
    for (let i = 0; i < 55; i++) {
        const x = rng.between(0,480);
        const y = rng.between(251,270);

        if (x > 148 && x < 235) continue;

        rect(x,y-4,1,4,0x435f63);
        rect(x+1,y-2,2,1,0x82968a);
    }
}
