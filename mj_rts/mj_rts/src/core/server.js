//--- RTS Sevrver ---
const express = require('express')
const app = express()
const port = process.env.port

const expressServer = app.listen(port , ()=> {
    console.log('RTSv2 SquadX on *:' + port)
})

//--- Create Express Server and SocketIO
const socketio = require('socket.io')
const io = socketio(expressServer)

module.exports = { app, io }