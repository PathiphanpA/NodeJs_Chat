class HogPlayer {

    constructor(socket_id) {
        this.socket_id = socket_id
        this.id = ''
        this.ca_name = ''
        this.ca_data = null
        this.rooms = []
        this.ready = false
        this.party_id = ''
    }

    is_blank() {
        return this.id == ''
    }

    reg(id,ca_name,ca_data) {
        this.id = id
        this.ca_name = ca_name
        this.ca_data = ca_data
        this.rooms = []
        this.ready = false
        this.party_id = ''
    }

    unreg() {
        this.id = ''
        this.ca_name = ''
        this.ca_data = null
        this.rooms = []
        this.ready = false
        this.party_id = ''
    }

    is_in(room) {
        return this.rooms.includes(room);
    }

    join(room) {
        if (!this.rooms.includes(room)) {
            this.rooms.push(room)
        }
    }

    leave(room) {
        if (this.rooms.includes(room)) {
            this.rooms.pop(room)
        }
    }

    //---check have party ---
    is_have_party() {
        return this.party_id !== ''
    }

}

module.exports = HogPlayer;