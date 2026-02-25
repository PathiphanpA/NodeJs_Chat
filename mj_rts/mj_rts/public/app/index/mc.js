/*
    Main controller
    App: wakana_01
    Page: index.html
    26 July 2020
*/

function maincontroller() {
    console.log("init maincontroller");

    //--- Init socket io ---
    //this.socket = io();
}

maincontroller.prototype.render = function() {
    console.log("start mc.js index");

    this.buttondelegate = new delegate( { filter:"mouse",scope:this,func:this.buttonclick }  );

    //--- turn off all auto correction
    const inputs = document.querySelectorAll('input');

    inputs.forEach(input => {
        input.setAttribute('autocomplete', 'off')
        input.setAttribute('autocorrect', 'off')
        input.setAttribute('autocapitalize', 'off')
        input.setAttribute('spellcheck', false)
    })
    //---
    this.register = new mview(document.getElementById("register"), { capture:["click"],delegate:this.buttondelegate} );
    this.unregister = new mview(document.getElementById("unregister"), { capture:["click"],delegate:this.buttondelegate} );

    this.be_server = new mview(document.getElementById("be_server"), { capture:["click"],delegate:this.buttondelegate} );
    this.be_client = new mview(document.getElementById("be_client"), { capture:["click"],delegate:this.buttondelegate} );
    this.leave = new mview(document.getElementById("leave"), { capture:["click"],delegate:this.buttondelegate} );

    this.chat = new mview(document.getElementById("chat"), { capture:["click"],delegate:this.buttondelegate} );


    this.socket = io();
    console.log(this.socket);

    this.socket_init(this.socket);
    console.log("Finish!");

};


//--- Direct call can not use this ---
maincontroller.prototype.socket_init = (socket) => {
    console.log("socket init");
    //--- list event ---

    socket.on('sysMessage', (objs) => {
        const messages = document.getElementById('messages');

        objs.forEach( (obj) => {
            const item = document.createElement('li');
            item.textContent = obj.id;
            messages.appendChild(item);
        })

        window.scrollTo(0, document.body.scrollHeight);
    });


    socket.on('chatMessage', (msg) => {
        const messages = document.getElementById('messages');
        const item = document.createElement('li');

        item.textContent = msg;
        messages.appendChild(item);

        window.scrollTo(0, document.body.scrollHeight);
    });

    socket.on('fightMessage', (msg) => {
        console.log('fight')
        const messages = document.getElementById('messages');
        const item = document.createElement('li');

        item.textContent = msg;
        messages.appendChild(item);

        window.scrollTo(0, document.body.scrollHeight);
    });






    socket.on('clientUpdated', (res) => {
        const messages = document.getElementById('playerlist');

        messages.innerHTML = '';

         res.forEach( (item) => {
            const row = document.createElement('li');
            row.textContent = item.user.ca_name;
            messages.appendChild(row);
        });

        window.scrollTo(0, document.body.scrollHeight);
    });

    socket.on('serverUpdated', (res) => {
        const messages = document.getElementById('playerlist');

        messages.innerHTML = '';

         res.forEach( (item) => {
            const row = document.createElement('li');
            row.textContent = item.user.ca_name;
            messages.appendChild(row);
        });

        window.scrollTo(0, document.body.scrollHeight);
    });

};

maincontroller.prototype.buttonclick = function(e,el) {
    console.log(el.config.id);
    console.log(this.socket);


    const id = el.config.id;

    if (id === "register") {
        //--- get data ---
        console.log("register click");

        const umt_id = document.getElementById('umt_id');
        const ca_name = document.getElementById('ca_name');

        if (umt_id.value !== '' && ca_name.value !== '') {
            this.socket.emit('regMessage', { umt_id: umt_id.value , ca_name : ca_name.value });
        }
    }

    if (id === "unregister") {
        //--- get data ---
        console.log("un register click");
        this.socket.emit('unregMessage');
    }

    if (id === "chat") {
        //--- get data ---
        const input = document.getElementById('input');
        if (input.value) {
            this.socket.emit('chatMessage', input.value);
            input.value = '';
        }
    }

    if (id === "be_server") {
        //--- get data ---
        console.log("be_server click");
        this.socket.emit('beserverMessage', () => {
            const messages = document.getElementById('playerlist');
            messages.innerHTML = '';
/*             messages.innerHTML = '';

            res.forEach( (item) => {
                const row = document.createElement('li');
                row.textContent = item.user.ca_name;
                messages.appendChild(row);
            });

            window.scrollTo(0, document.body.scrollHeight); */
        });
    }

    if (id === "be_client") {
        //--- get data ---
        console.log("be_client click");
        this.socket.emit('beclientMessage', () => {
            const messages = document.getElementById('playerlist');
            messages.innerHTML = '';
/*             messages.innerHTML = '';

            res.forEach( (item) => {
                const row = document.createElement('li');
                row.textContent = item.user.ca_name;
                messages.appendChild(row);
            });

            window.scrollTo(0, document.body.scrollHeight); */
        });
    }

    if (id === "leave") {
        //--- get data ---
        console.log("leave click");
        this.socket.emit('leaveMessage');

        //--- clear
        const messages = document.getElementById('playerlist');
        messages.innerHTML = '';
    }

};
