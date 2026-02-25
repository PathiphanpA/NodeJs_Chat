
const party = require('./HogParty')

class HogMatch {

    constructor() {
        //--- All connection in server ---
        this.partys = []
    }

    get_uid(length) {
        let result = ''
        const characters = 'abcdefghijklmnopqrstuvwxyz0123456789'

        // Loop to generate characters for the specified length
        for (let i = 0; i < length; i++) {
            const randomInd = Math.floor(Math.random() * characters.length)
            result += characters.charAt(randomInd)
        }
        return result;
    }

    //--- add player to server ---
    addParty() {
        const id = this.get_uid(10)
        this.partys.push(new party( id))

        return id
    }

    //--- find party by id ---
    find(id) {
        const inx = this.partys.findIndex( (item)=> { return item.id == id} )
        return this.partys[inx]
    }

    


}

module.exports = { HogMatch };