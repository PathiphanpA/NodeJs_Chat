//--- Socket Main Process ---

const io = require('../core/server').io
const util = require('util')

//--- Store Client Data ---
const clients = []

const umt_player = []

const umt_server = []
const umt_client = []


//--- Event name ---
const systemEvent = "sysMessage";
const chatEvent = "chatMessage";
//---umt event ---
const regEvent = "regMessage";
const unregEvent = "unregMessage";

const beserverEvent = "beserverMessage";
const beclientEvent = "beclientMessage";
const leaveEvent = "leaveMessage";

const clientUpdatedEvent = "clientUpdated";
const serverUpdatedEvent = "serverUpdated";

const fightEvent = "fightMessage";


const connectMsg = (socket) => {
	return 'Connected ' + util.inspect(socket.id) + ', total: ' + clients.length
}

const disconnectMsg = (socket) => {
	return 'Disconnected ' + util.inspect(socket.id) + ', total: ' + clients.length
}


const registerMsg = (socket) => {
	return 'Register ' + util.inspect(socket.id) + ', total: ' + umt_player.length
}

const unregisterMsg = (socket) => {
	return 'Unregister ' + util.inspect(socket.id) + ', total: ' + umt_player.length
}


const serverMsg = (socket) => {
	return 'Be Server ' + util.inspect(socket.id) + ', total: ' + umt_server.length
}

const clientMsg = (socket) => {
	return 'Be Client ' + util.inspect(socket.id) + ', total: ' + umt_client.length
}

const leaveMsg = (socket) => {
	return 'Leave ' + util.inspect(socket.id)
}


io.of('/').on('connection', (socket) => {
	//track connected clients via log
	clients.push(socket.id)

	const clientConnectedMsg = connectMsg(socket);

	io.emit(chatEvent, clientConnectedMsg)
	io.emit(systemEvent,[ { id: socket.id} ])

	console.log(clientConnectedMsg)

	//-- disconnect ---
    socket.on('disconnect', (reason)=>{
		clients.pop(socket.id)

		//--- leave all room ---
		const server_inx = umt_server.findIndex( (item)=> { return item.socket_id == socket.id} );
		//--- if in server ---
		if (server_inx > -1) {
			umt_server.splice(server_inx,1)
			socket.leave("umt_server");
			//--- send client list ---
			io.to("umt_client").emit(serverUpdatedEvent, umt_server )
			console.log(umt_server)
		}

		const client_inx = umt_client.findIndex( (item)=> { return item.socket_id == socket.id} );
		//--- if in server ---
		if (client_inx > -1) {
			umt_client.splice(client_inx,1)
			socket.leave("umt_client");
			//--- send client list ---
			io.to("umt_server").emit(clientUpdatedEvent, umt_client )
			console.log(umt_client)
		}

		//--- leave player ---
		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == socket.id} );
		if (find_inx > -1) {
			umt_player.splice(find_inx,1)
		}

		const clientDisconnectedMsg = disconnectMsg(socket)
		io.emit(chatEvent, clientDisconnectedMsg)

		console.log(clientDisconnectedMsg + ' Reason:' + reason)
	})

	//multicast received message from client
	socket.on(chatEvent, (msg) =>{
		const combinedMsg = socket.id.substring(0,4) + ': ' + msg
		io.emit(chatEvent, combinedMsg)
		console.log('multicast: ' + combinedMsg)
	})

	// register
	socket.on(regEvent, (userobj) =>{
		console.log("register")
		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == socket.id} );
		if (find_inx == -1) {
			umt_player.push( {  socket_id: socket.id , user: userobj } ) ;
			const Msg = registerMsg(socket)
			io.emit(chatEvent, Msg)
		}

		console.log(umt_player)
	})

	// fight
	socket.on(fightEvent, (fightobj) =>{
		console.log("fight")

		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == fightobj.socket_id} );

		if (find_inx != -1) {
			 // to individual socketid (private message)
			//console.log(fightobj.socket_id)
  			io.to(fightobj.socket_id).emit( fightEvent, fightobj.server)

			//io.emit( fightEvent, fightobj.server)
			console.log(fightobj)
		}
		//console.log(umt_player)
	})


	// unregister
	socket.on(unregEvent, () =>{
		console.log("unregister")
		//--- leave all room ---
		const server_inx = umt_server.findIndex( (item)=> { return item.socket_id == socket.id} );
		//--- if in server ---
		if (server_inx > -1) {
			umt_server.splice(server_inx,1)
			socket.leave("umt_server");
			//--- send client list ---
			io.to("umt_client").emit(serverUpdatedEvent, umt_server )
			console.log(umt_server)
		}

		const client_inx = umt_client.findIndex( (item)=> { return item.socket_id == socket.id} );
		//--- if in server ---
		if (client_inx > -1) {
			umt_client.splice(client_inx,1)
			socket.leave("umt_client");
			//--- send client list ---
			io.to("umt_server").emit(clientUpdatedEvent, umt_client )
			console.log(umt_client)
		}

		//--- leave umt ---
		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == socket.id} );
		if (find_inx > -1) {
			umt_player.splice(find_inx,1)
			const Msg = unregisterMsg(socket)
			io.emit(chatEvent, Msg)
		}

		console.log(umt_player)
	})

	// beserverEvent
	socket.on(beserverEvent, () =>{
		console.log("beserverEvent")

		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == socket.id} );
		const server_inx = umt_server.findIndex( (item)=> { return item.socket_id == socket.id} );
		const client_inx = umt_client.findIndex( (item)=> { return item.socket_id == socket.id} );

		if (find_inx > -1  && server_inx == -1 && client_inx == -1) {
			//--check exist ---
			umt_server.push( umt_player[find_inx])
			//--- join server room ---
			socket.join("umt_server");

			//--- send server list to client ---
			io.to("umt_client").emit(serverUpdatedEvent, umt_server)

			//--- return
			console.log(umt_server)
			//--- return umt client list ---
			//callback({ msg: 'client_list ok'});

			socket.emit(clientUpdatedEvent,umt_client);

			const Msg = serverMsg(socket)
			io.emit(chatEvent, Msg)
		}
	})

	// beclientEvent
	socket.on(beclientEvent, () =>{
		console.log("beclientEvent")
		//--- check exist ---
		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == socket.id} );
		const server_inx = umt_server.findIndex( (item)=> { return item.socket_id == socket.id} );
		const client_inx = umt_client.findIndex( (item)=> { return item.socket_id == socket.id} );

		if (find_inx > -1 && server_inx == -1 && client_inx == -1) {
			//--- check exist ---
			umt_client.push( umt_player[find_inx])
			//--- join client room ---
			socket.join("umt_client");

			//--- send server list to client ---
			io.to("umt_server").emit(clientUpdatedEvent, umt_client )

			//--- return
			console.log(umt_client)
			//--- return umt server list ---
			//callback(umt_server);
			//callback({ msg: 'server_list ok'})
			socket.emit(serverUpdatedEvent,umt_server);

			const Msg = clientMsg(socket)
			io.emit(chatEvent, Msg)
		}
	})


	// Leave client or server room
	socket.on(leaveEvent, () =>{
		console.log("leaveEvent")

		const find_inx = umt_player.findIndex( (item)=> { return item.socket_id == socket.id} );

		if (find_inx > -1) {
			const server_inx = umt_server.findIndex( (item)=> { return item.socket_id == socket.id} );
			//--- if in server ---
			if (server_inx > -1) {
				umt_server.splice(server_inx,1)
				socket.leave("umt_server");
				//--- send client list ---
				io.to("umt_client").emit(serverUpdatedEvent, umt_server)
				console.log(umt_server)
			}

			const client_inx = umt_client.findIndex( (item)=> { return item.socket_id == socket.id} );
			//--- if in server ---
			if (client_inx > -1) {
				umt_client.splice(client_inx,1)
				socket.leave("umt_client");
				//--- send client list ---
				io.to("umt_server").emit(clientUpdatedEvent, umt_client )
				console.log(umt_client)
			}

			const Msg = leaveMsg(socket)
			io.emit(chatEvent, Msg)
		}
	})

})


//module.exports = io