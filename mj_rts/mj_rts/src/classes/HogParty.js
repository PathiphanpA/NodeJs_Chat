

class HogParty {

    constructor(id) {
        //--- All connection in server ---
        this.id = id
        this.party_name = ''
        this.players = []
    }

    join(player) {
        this.players.push(player)
    }

    leave(player) {
        const inx = this.players.findIndex( (item)=> { return item.id == player.id} )
        //--- if in server ---
        if (inx > -1) {
            this.players.splice(inx,1)
        }
    }

    count() {
        return this.players.length
    }

    //--- set player ready ---
    ready(player){
        const inx = this.players.findIndex( (item)=> { return item.id == player.id} )
        if (inx > -1) {
            this.players[inx].ready = true
        }
    }

    not_ready(player){
        const inx = this.players.findIndex( (item)=> { return item.id == player.id} )
        if (inx > -1) {
            this.players[inx].ready = false
        }
    }

    //--- check all player ready ---
    is_all_ready() {
        return this.players.every( (item) => { return item.ready } )
    }

}

module.exports = HogParty