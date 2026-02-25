const io = require('../core/server').io

const HogServerInst = require('./hogMain')

const ns = '/admin'

const ns_hog = '/hog'


io.of(ns).on('connection', (socket) => {
    console.log('admin(conn):' + socket.id)

    console.log(HogServerInst.clients.length)
})