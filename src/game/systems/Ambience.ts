class Ambience {

    private context?: AudioContext;
    private master?: GainNode;
    private wind?: GainNode;
    private water?: GainNode;

    private enabled = false;
    private indoors = false;
    private pondDistance = 200;

    get isEnabled() {
        return this.enabled;
    }

    async toggle() {

        if(!this.context) this.create();

        await this.context?.resume();

        this.enabled = !this.enabled;
        this.refresh();
    }

    install() {
        window.addEventListener('keydown', async event => {
            if (event.code !== 'KeyM' || event.repeat) return;

            if (!this.context) this.create();

            await this.context?.resume();

            this.enabled = !this.enabled;
            this.refresh();
        });
    }

    private create() {

        const context = new AudioContext();
        this.context = context;

        const master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);

        this.master = master;

        const length = context.sampleRate * 4;
        const buffer = context.createBuffer(
            1, length, context.sampleRate
        );

        const data = buffer.getChannelData(0);

        let previous = 0;

        for (let i = 0; i < length; i++) {
            const noise = Math.random() * 2 - 1;
            previous = (previous + 0.02 * noise) / 1.02;
            data[i] = previous * 3;
        }

        // Soft wind
        const windSource = context.createBufferSource();
        windSource.buffer = buffer;
        windSource.loop = true;

        const windFilter = context.createBiquadFilter();
        windFilter.type = 'lowpass';
        windFilter.frequency.value = 420;

        this.wind = context.createGain();
        this.wind.gain.value = 0.3;

        windSource.connect(windFilter);
        windFilter.connect(this.wind);
        this.wind.connect(master);
        windSource.start();

        // Pond texture
        const waterSource = context.createBufferSource();
        waterSource.buffer = buffer;
        waterSource.loop = true;

        const waterFilter = context.createBiquadFilter();
        waterFilter.type = 'bandpass';
        waterFilter.frequency.value = 1350;
        waterFilter.Q.value = 0.65;

        this.water = context.createGain();
        this.water.gain.value = 0;

        waterSource.connect(waterFilter);
        waterFilter.connect(this.water);
        this.water.connect(master);
        waterSource.start(0, 1);
    }

    setIndoors(value: boolean) {
        this.indoors = value;
        this.refresh();
    }

    setPondDistance(distance: number) {
        this.pondDistance = distance;
        this.refresh();
    }

    private refresh() {

        if (!this.context || !this.master) return;

        const time = this.context.currentTime;

        this.master.gain.setTargetAtTime(
            this.enabled ? 0.18 : 0,
            time, 0.3
        );

        this.wind?.gain.setTargetAtTime(
            this.indoors ? 0.04 : 0.3,
            time, 0.5
        );

        const proximity = Math.max(
            0, 1-this.pondDistance/100
        );

        this.water?.gain.setTargetAtTime(
            this.indoors ? 0 : proximity*0.4,
            time, 0.5
        );
    }
}

export const ambience = new Ambience();

