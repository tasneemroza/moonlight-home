type TouchKey = {
    key: string;
    code: string;
    keyCode: number;
};

export function installTouchControls() {

    if(document.getElementById('touch-controls')) return;

    const controls = document.createElement('div');

    controls.id = 'touch-controls';
    controls.setAttribute('aria-label','Touchscreen game controls');

    controls.innerHTML = `
        <div class="touch-direction"></div>
        <div class="touch-actions"></div>
    `;

    document.body.appendChild(controls);

    const direction = controls.querySelector(
        '.touch-direction'
    )!;

    const actions = controls.querySelector(
        '.touch-actions'
    )!;

    const held = new Map<string,TouchKey>();

    function emit(type:string,binding:TouchKey) {

        const event = new KeyboardEvent(type,{
            key:binding.key,
            code:binding.code,
            bubbles:true,
            cancelable:true
        });

        Object.defineProperty(event,'keyCode',{
            get:()=>binding.keyCode
        });

        Object.defineProperty(event,'which',{
            get:()=>binding.keyCode
        });

        window.dispatchEvent(event);
    }

    function press(binding:TouchKey) {

        if(held.has(binding.code)) return;

        held.set(binding.code,binding);

        emit('keydown',binding);
    }

    function release(binding:TouchKey) {

        if(!held.has(binding.code)) return;

        held.delete(binding.code);

        emit('keyup',binding);
    }

    function addButton(
        parent:Element,
        label:string,
        binding:TouchKey,
        hold=false,
        position?:string
    ) {

        const button = document.createElement('button');

        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-label',label);

        if(position) button.style.gridArea = position;

        button.addEventListener('pointerdown',event=> {

            event.preventDefault();

            button.setPointerCapture(event.pointerId);
            button.classList.add('pressed');

            press(binding);

            if(!hold) {

                window.setTimeout(()=>{
                    release(binding);
                    button.classList.remove('pressed');
                },100);
            }
        });

        const stop = ()=> {

            if(hold) release(binding);

            button.classList.remove('pressed');
        };

        button.addEventListener('pointerup',stop);
        button.addEventListener('pointercancel',stop);
        button.addEventListener('lostpointercapture',stop);

        button.addEventListener('contextmenu',event=>
            event.preventDefault()
        );

        parent.appendChild(button);
    }

    // Movement buttons
    addButton(
        direction,'↑',
        {key:'ArrowUp',code:'ArrowUp',keyCode:38},
        true,'up'
    );

    addButton(
        direction,'←',
        {key:'ArrowLeft',code:'ArrowLeft',keyCode:37},
        true,'left'
    );

    addButton(
        direction,'→',
        {key:'ArrowRight',code:'ArrowRight',keyCode:39},
        true,'right'
    );

    addButton(
        direction,'↓',
        {key:'ArrowDown',code:'ArrowDown',keyCode:40},
        true,'down'
    );

    // Gameplay buttons
    addButton(actions,'Interact',{
        key:'e',code:'KeyE',keyCode:69
    });

    addButton(actions,'Garden',{
        key:'g',code:'KeyG',keyCode:71
    });

    addButton(actions,'Pet',{
        key:'p',code:'KeyP',keyCode:80
    });

    addButton(actions,'Charm',{
        key:'f',code:'KeyF',keyCode:70
    });

    addButton(actions,'Bag',{
        key:'i',code:'KeyI',keyCode:73
    });

    addButton(actions,'Journal',{
        key:'j',code:'KeyJ',keyCode:74
    });

    addButton(actions,'Sound',{
        key:'m',code:'KeyM',keyCode:77
    });

    addButton(actions,'Menu',{
        key:'Escape',code:'Escape',keyCode:27
    });

    window.addEventListener('blur',()=> {

        for(const binding of held.values()) {
            release(binding);
        }

        controls.querySelectorAll('.pressed')
            .forEach(button=>
                button.classList.remove('pressed')
            );
    });
}
