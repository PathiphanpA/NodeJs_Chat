const io = require('../core/server').io

//--- In Instance ---
const HogServer = require('../classes/HogServer').HogServer
const HogMatch = require('../classes/HogMatch').HogMatch

const HogServerInst = new HogServer()
const HogMatchInst = new HogMatch()

//--- Event Define ---
const regEvent = "regMessage"
const unregEvent = "unregMessage"

const chatEvent = "chatMessage"
const directEvent = "directMessage"

const lobbyUpdatedEvent = "lobbyUpdateMessage"
const friendEvent = "friendMessage"
const matchEvent = "matchMessage"
//--- party event ---
const partyCreateEvent = "partyCreateMessage"
const partyJoinEvent = "partyJoinMessage"
const partyLeaveEvent = "partyLeaveMessage"
const partyInviteEvent = "partyInviteMessage"
const partyUpdateEvent = "partyUpdateMessage"
const partyChatEvent = "partyChatMessage"

const matchReadyEvent = "matchReadyMessage"
const matchNotReadyEvent = "matchNotReadyMessage"
const matchUpdateEvent = "matchUpdateMessage"
const matchStartEvent = "matchStartMessage"


const ns = '/hog'

//--- process disconnect ---
const onDisconnect = (socket) => {
	const player = HogServerInst.find(socket.id)
	//--- player has socket, player is not blank ---
	if (player && !player.is_blank()) {
		socket.leave('lobby')
		updateLobby()
	}
}

//--- update player list in lobby ---
const updateLobby = () => {
	const room = 'lobby'
	//--- send to all lobby player list --
	io.of(ns).to(room).emit(lobbyUpdatedEvent, HogServerInst.inroom(room))
}

//--- update player list in lobby ---
const updateParty = (party_id) => {
	console.log('update party: ' + party_id)
	console.log(HogMatchInst.find(party_id).players)
	//--- send to all lobby player list --
	io.of(ns).to(party_id).emit(partyUpdateEvent, HogMatchInst.find(party_id).players)
}

io.of(ns).on('connection', (socket) => {
	//--- On Connect ---
	console.log('hog(conn):' + socket.id)
	HogServerInst.addClient(socket.id)

	//--- On Dicconnect ---
	socket.on('disconnect', (reason)=>{
		console.log('hog(disconn): ' +reason)
		onDisconnect(socket)
		HogServerInst.removeClient(socket.id)
	})

	//--- On Register ---
	socket.on(regEvent, (userobj) =>{
		console.log('hog(reg): ' + socket.id)

		const player = HogServerInst.find(socket.id)

		let valid = (Object.hasOwn(userobj,'ca_id') && Object.hasOwn(userobj,'ca_name') && Object.hasOwn(userobj,'ca_data'))

		//--- player has socket, valid data input, player is blank ---
		if (player && valid && player.is_blank()) {
			player.reg(userobj.ca_id, userobj.ca_name, userobj.ca_data)

            //--- reg player join lobby room ---
			const room = 'lobby'
            socket.join(room)
			player.join(room)

			console.log('player reg: ' + player.ca_name)
			//--- send to all lobby player list --
			updateLobby()
		}
	})

	//--- On UnRegister ---
	socket.on(unregEvent, () =>{
		console.log('hog(unreg): ' + socket.id)
		onDisconnect(socket)
	})

    //multicast received message from client
	socket.on(chatEvent, (msg) =>{
        //--- only registered player can chat ---
        const player = HogServerInst.find(socket.id)
        if (player) {
			console.log('hog(chat): ' + socket.id + ' msg: ' + msg)
			const sendMsg = { sender: player , msg: msg , at: new Date() }
			io.of(ns).emit(chatEvent, sendMsg)
        }
	})

	//friend request event
	socket.on(friendEvent, (friendobj) =>{
		//--- only registered player can chat ---
		const player = HogServerInst.find(socket.id)
		const friend = HogServerInst.find(friendobj.id)

		if (player && friend) {
			console.log('hog(friend): ' + socket.id + ' to ' + friendobj.id + " msg: " + friendobj.msg)
			const sendMsg = { sender: player , msg: friendobj.msg ,at: new Date() }
			io.of(ns).to(friendobj.id).emit(friendEvent, sendMsg)
		}
	})

	//direct chat event
	socket.on(directEvent, (directObj) =>{
		//--- only registered player can chat ---
		const player = HogServerInst.find(socket.id)
		const friend = HogServerInst.find(directObj.id)

		if (player && friend) {
			console.log('hog(direct): ' + socket.id + ' to ' + directObj.id + " msg: " + directObj.msg)
			const sendMsg = { sender: player , msg: directObj.msg ,at: new Date()}
			io.of(ns).to(directObj.id).emit(directEvent, sendMsg)
		}
	})

	//party event
	socket.on(partyCreateEvent, () =>{
		const player = HogServerInst.find(socket.id)

		if (player) {
			console.log('hog(party create): ' + socket.id)

			//--- create party ---
			if (player.is_have_party() == false) {
				const party_id = HogMatchInst.addParty()

				const party = HogMatchInst.find(party_id)
				party.join(player)

				player.party_id = party_id
				//--- join party room ---
				const room = party_id
				socket.join(room)
				console.log('hog(party): ' + socket.id + " create party: " + party_id)

				//--- update party member ---
				updateParty(room)
				//--- update lobby data ---
				updateLobby()
			}
		}
	})

	socket.on(partyLeaveEvent, () =>{
		const player = HogServerInst.find(socket.id)

		if (player) {
			console.log('hog(party leave): ' + socket.id)

			console.log(player.party_id)
			console.log(player.is_have_party())

			//--- leave party ---
			if (player.is_have_party()) {
				const party = HogMatchInst.find(player.party_id)

				console.log(party.id)
				if (party) {
					const room = party.id
					party.leave(player)
					socket.leave(room)
					console.log('hog(party leave): ' + socket.id + "party: " + party.id)
					player.party_id = ''

					//--- update party member ---
					updateParty(room)
					//--- update lobby data ---
					updateLobby()
				}
			}
		}
	})

	socket.on(partyJoinEvent, (party_id) =>{
		const player = HogServerInst.find(socket.id)

		if (player) {
			console.log('hog(party join): ' + socket.id + " party_id: " + party_id)

			//--- join party ---
			if (player.is_have_party() == false) {
				const party = HogMatchInst.find(party_id)
				if (party && party.count() < 3) {
					const room = party_id

					party.join(player)
					socket.join(room)

					player.party_id = room
					//--- update party member ---
					updateParty(room)
					//--- update lobby data ---
					updateLobby()
				}
			}
		}
	})

	socket.on(partyInviteEvent, (socket_id) =>{
		const player = HogServerInst.find(socket.id)

		if (player) {
			console.log('hog(party invite): ' + socket.id + " to " + socket_id)
			//--- invite party ---
			if (player.is_have_party()) {
				const party = HogMatchInst.find(player.party_id)
				if (party) {
					const sendMsg = { sender: player , msg: 'invite' ,at: new Date()}
					//--- send direct to invited player ---
					io.of(ns).to(socket_id).emit(partyInviteEvent, sendMsg)
				}
			}
		}
	})

	//multicast received message from party
	socket.on(partyChatEvent, (msg) =>{
        //--- only registered player can chat ---
        const player = HogServerInst.find(socket.id)
        if (player && player.is_have_party()) {
			console.log('hog(party chat): ' + socket.id + ' msg: ' + msg)
			const sendMsg = { sender: player , msg: msg , at: new Date() }
			io.of(ns).to(player.party_id).emit(partyChatEvent, sendMsg)
        }
	})

	//match event
	socket.on(matchEvent, (matchObj) =>{
		//--- only registered player can chat ---
		/* const player = HogServerInst.find(socket.id)

		if (player) {
			console.log('hog(match): ' + socket.id + " msg: " + matchObj.msg)

			if (matchObj.msg == 'create') {
				const party_id = HogMatchInst.addParty(player)
				player.party_id = party_id

				console.log('hog(match): ' + socket.id + " create party: " + party_id)
			}

			if (matchObj.msg == 'leave') {
				const party = HogMatchInst.find(player.party_id)
				if (party) {
					party.leave(player)
					player.party_id = ''
				}
			}
		} */
	})








})

module.exports = HogServerInst