//--- .env ---
require('dotenv').config()
//--- Main Starting Poinit ---

//--- Create ExpressServer and IO ---
const app = require('./src/express/expressMain')
//--- Socket Init ---
require('./src/socket/socketMain')
require('./src/socket/hogMain')
require('./src/socket/adminMain')

//--- add static ---
const express = require('express')
app.use(express.static(__dirname + '/public'))