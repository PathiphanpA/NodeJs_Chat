/*
 * Moro SDK V 1.0
 * 13 Jan 2017
 * 
 * Moro SDK V 1.5
 * 13 Jun 2019 
 */

function moroClass() {
    this.ow = false; 
    this.config = false;
    this.sdkroot = "";
    this.jsonloader = false;
    this.locations = [];

    console.log('Moro SDK 1.6');
}

moroClass.prototype.initlib = function(config) {
    console.log("App:" + config.app + " on Moro Version:" + config.version + " Say Hi to:" + config.account)

    this.config = config;
    //--- Load OW and point to the directory ---
    if (config.version === "1.0" || config.version === "1.5") {
        this.sdkroot = "/sdk/moro_01";
        console.log("Point to -> " + this.sdkroot);
        this.loadowlib( { location:this.sdkroot } );
    }
};

//--- Add ow.js to Script  section ---
moroClass.prototype.loadowlib = function(config) { 
    var head = document.getElementsByTagName("head")[0];
    var liblocation = config.location; 
    var script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = liblocation + "/ow.js";
    script.moro = this;
    script.onload = function() {
        this.moro.onowloadedlib.apply(this.moro,[]);
    };
    head.appendChild(script); 
};

//--- Finish loading ow.js process  custom lib in config  ---
moroClass.prototype.onowloadedlib = function() {
    console.log('load ow.js complete.');
    this.ow = new owClass();

    if (typeof this.config.owlib === 'string' || this.config.owlib instanceof String) {  
        this.locations.push( {id:"ow",location: this.config.owlib } );       
    }  else if (Array.isArray(this.config.owlib)) {
        //console.log("ow Array location")
        for (var i=0;i < this.config.owlib.length;i++) {
            this.locations.push( {id:"ow" + i,location: this.config.owlib[i] } );   
            //console.log(this.config.owlib[i]);
        }
    }

    if (typeof this.config.userlib === 'string' || this.config.userlib instanceof String) {  
        this.locations.push( {id:"user",location: this.config.userlib } );       
    } else if (Array.isArray(this.config.userlib)) {
        //console.log("user Array location")
        
        for (var i=0;i < this.config.userlib.length;i++) {
            this.locations.push( {id:"user" + i,location: this.config.userlib[i] } );     
            //console.log(this.config.userlib[i]);
        }
    }

    if (this.locations.length > 0) {
        this.jsonloader = new JSONLoader();
        this.jsonloader.getJSON( this.locations ,
                                 { scope:this,func:this.libfinished } );  
    } else {
        this.libfinished();
    }
};

moroClass.prototype.libfinished = function() {
    console.log("read JSON from Location");
    //console.log(this.jsonloader);

    if (this.jsonloader) {
        var alllibs = [];
        for (var i =0; i < this.locations.length; i++) {
            var libs = this.jsonloader.json[this.locations[i].id];

            if (this.locations[i].id.indexOf("ow") !== -1) {
                for (var j =0; j < libs.length; j++) {
                    libs[j].location = this.sdkroot;
                }
            }
            alllibs  = alllibs.concat(libs);
        }  
        
        console.log(alllibs);
        
        this.ow.initWithConfig( this.config.funcinit , alllibs);   
    } else {
        console.log("No library");
    }

};
    
var moro = new moroClass();