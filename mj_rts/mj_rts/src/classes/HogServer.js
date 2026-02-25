
const player = require('./HogPlayer')


class HogServer {

    constructor() {
        //--- All connection in server ---
        this.clients = []
    }

    //--- add player to server ---
    addClient(socket_id) {
        this.clients.push(new player( socket_id))
    }

    //--- remove player from server ---
    removeClient(socket_id) {
        //--- leave all room ---
		const inx = this.clients.findIndex( (item)=> { return item.socket_id == socket_id} )
		//--- if in server ---
		if (inx > -1) {
			this.clients.splice(inx,1)
        }
    }

    //--- find player by socket_id ---
    find(socket_id) {
        const inx = this.clients.findIndex( (item)=> { return item.socket_id == socket_id} )
        return this.clients[inx]
    }

    //--- get players in room ---
    inroom(room) {
        return this.clients.filter( (item) => { return item.is_in(room) } )
    }

}


module.exports = { HogServer }