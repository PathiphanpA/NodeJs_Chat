/*
 * Operative Web
 * V 4.0 
 * Moro
 * 13 Jan 2017
 * 27 Feb 2017 Update JSON Loading
 * 
 * 13 Jun 2019 Update HTML Loading;.
 * 
 * 17 Sep 2019 Update JSON data Loading;.
 */

function JSONLoader() {
    this.status = 1; // 1 = not load , 0 = loaded
    this.files = []; 
    this.json = {};
    this.onfinish = false;          
}

//--- location = location < Object { id: ,location: } or array of location
JSONLoader.prototype.getJSON = function(location,onfinish) {
    if (!Array.isArray(location)) {
        this.files.push({ id:location.id, location:location.location , status:1 });
    } else {
        for (var i =0; i < location.length; i++) {
           this.files.push({ id:location[i].id, location:location[i].location , status:1 }); 
       }    
    }
    
    this.onfinish = onfinish;
    //--- set total javascript load ---
    for (var i =0; i < this.files.length; i++) {
        this.loadJSON(this.files[i]);
    }
};

JSONLoader.prototype.loadJSON = function(fileobj) {
    var curdate = new Date();
    var alltime = curdate.getTime();
    var request = false;
        if (!window.XMLHttpRequest) { 
            if (window.ActiveXObject) {
                request = new ActiveXObject("Microsoft.XMLHTTP");
            } else { console.log("Ajax not Supported"); }
        } else { request = new XMLHttpRequest();}
    request.fileobj = fileobj;
    request.open("GET",fileobj.location + "?&t=" + alltime);
    request.onreadystatechange = this.callback(this,this.onJSONloaded);
    request.send(null);
};

JSONLoader.prototype.callback = function(context,func) {
    return function(e) { return func.apply(context,[e]); };
};

JSONLoader.prototype.onJSONloaded = function(e) {
    if (e.target.readyState === 4 && e.target.status === 200) {
        var jsonresult = "";
        try {
            jsonresult = JSON.parse(e.target.responseText);
        }
        catch(e){
            jsonresult = false;
        }
        
        this.json[e.target.fileobj.id] = jsonresult;
        e.target.fileobj.status = 0;

        console.log("JSON read from -> "  + e.target.fileobj.location);
    } 
    //--- check for all finished
    var liball = true;
    for (var i=0;i<this.files.length;i++) {
        if (this.files[i].status !== 0) { liball = false;break; }
    }
    if (liball) { 
        this.status = 0;
        //--- Callback to ow send that all module is loaded 
        if (this.onfinish) {
            this.onfinish.func.apply(this.onfinish.scope,[this]);
        }
    }
};

//--- Library Loading Class ---
function libsClass() {
    this.location = "";
    this.libname = "";
    this.status = 1; // 1 = not load , 0 = loaded
    this.modules = []; 
    this.onfinish = false;
    this.ow = false;

    this.libtype = ""
    this.HTML  = {};
    this.JSON = {};
}

//--- ow need to call after init use call by name --
libsClass.prototype.createowLib = function(lib,location,names) {
    this.libname = lib;
    this.location = location;
    this.libtype = "js";
    for (var i =0; i < names.length; i++) {
        this.modules.push( { modulename: names[i] , funcname:"create" + names[i], status:1 } );
    }
};

//--- ess no need to call after init --
libsClass.prototype.createessLib = function(lib,location,names) {
    this.libname = lib;
    this.location = location;
    this.libtype = "js";
    for (var i =0; i < names.length; i++) {
        this.modules.push( { modulename: names[i] , funcname:"", status:1 } );
    }
};

//--- HTML lib --
libsClass.prototype.createhtmlLib = function(lib,location,names) {
    this.libname = lib;
    this.location = location;
    this.libtype = "html";
    for (var i =0; i < names.length; i++) {
        this.modules.push( { modulename: names[i] , funcname:"", status:1 } );
    }
};

//--- JSON lib --
libsClass.prototype.createJSONLib = function(lib,location,names) {
    this.libname = lib;
    this.location = location;
    this.libtype = "json";
    for (var i =0; i < names.length; i++) {
        this.modules.push( { modulename: names[i] , funcname:"", status:1 } );
    }
};

//--- Service lib --
libsClass.prototype.createServiceLib = function(lib,location,names) {
    this.libname = lib;
    this.location = location;
    this.libtype = "service";
    for (var i =0; i < names.length; i++) {
        this.modules.push( { modulename: names[i] , funcname:"", status:1 } );
    }
};



libsClass.prototype.init = function(ow,onfinish) {
    this.ow = ow;
    this.onfinish = onfinish;
    //--- set total javascript load ---
    for (var i =0; i < this.modules.length; i++) {
        this.loadModule(this.modules[i]);
    }
};

libsClass.prototype.loadModule = function(module) {

    if (this.libtype  == "js") {
        var head = document.getElementsByTagName("head")[0];
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = this.location + "/" + this.libname + "/" + module.modulename  +".js";
        script.lib = this;
        script.module = module;
        script.onload = function() {
            this.lib.onjslibloaded.apply(this.lib,[this.module]);
        };
        head.appendChild(script); 
    } else if (this.libtype  == "html") {
        var curdate = new Date();
        var alltime = curdate.getTime();
        var request = false;
            if (!window.XMLHttpRequest) { 
                if (window.ActiveXObject) {
                    request = new ActiveXObject("Microsoft.XMLHTTP");
                } else { console.log("Ajax not Supported"); }
            } else { request = new XMLHttpRequest();}
        request.lib = this;
        request.module = module;
        request.open("GET",this.location + "/" + this.libname + "/" + module.modulename  +".html" + "?&t=" + alltime);
        request.onreadystatechange = function(e) {
            this.lib.onhtmllibloaded.apply(this.lib,[e,this.module]);
        };
        request.send(null);
    } else if (this.libtype  == "json") {
        var curdate = new Date();
        var alltime = curdate.getTime();
        var request = false;
            if (!window.XMLHttpRequest) { 
                if (window.ActiveXObject) {
                    request = new ActiveXObject("Microsoft.XMLHTTP");
                } else { console.log("Ajax not Supported"); }
            } else { request = new XMLHttpRequest();}
        request.lib = this;
        request.module = module;
        request.open("GET",this.location + "/" + this.libname + "/" + module.modulename  +".json" + "?&t=" + alltime);
        request.onreadystatechange = function(e) {
            this.lib.onjsonlibloaded.apply(this.lib,[e,this.module]);
        };
        request.send(null);
    } else if (this.libtype  == "service") {
        console.log("Service -> " + this.location);
        var head = document.getElementsByTagName("head")[0];
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = this.location;
        script.lib = this;
        script.module = module;
        script.onload = function() {
            this.lib.onserviceloaded.apply(this.lib,[this.module]);
        };
        head.appendChild(script); 
    }
};

libsClass.prototype.onhtmllibloaded = function(e,module) {
    if (e.target.readyState === 4 && e.target.status === 200) {
        var html = e.target.responseText
        this.HTML[module.modulename] = html;
        module.status = 0;
        console.log("Module HTML Finish : "  + this.libname + "->" + module.modulename);
        this.checktofinish();
    } 
};

libsClass.prototype.onjsonlibloaded = function(e,module) {
    if (e.target.readyState === 4 && e.target.status === 200) {

        var jsonresult = "";
        try {
            jsonresult = JSON.parse(e.target.responseText);
        }
        catch(e){
            jsonresult = false;
        }

        this.JSON[module.modulename] = jsonresult;
        module.status = 0;
        console.log("Module JSON Finish : "  + this.libname + "->" + module.modulename);
        this.checktofinish();
    } 
};

libsClass.prototype.onjslibloaded = function(module) {
    if (module.funcname.length > 0) {
        this.ow[module.funcname].apply(this.ow,[]);
    }
    
    module.status = 0;
    console.log("Module JS Finish : "  + this.libname + "->" + module.modulename);
    this.checktofinish();
};

libsClass.prototype.onserviceloaded = function(module) {
    if (module.funcname.length > 0) {
        this.ow[module.funcname].apply(this.ow,[]);
    }
    
    module.status = 0;
    console.log("Module Service Finish : "  + this.libname + "->" + module.modulename);
    this.checktofinish();
};


libsClass.prototype.checktofinish = function() {
    var liball = true;
    for (var i=0;i<this.modules.length;i++) {
        if (this.modules[i].status !== 0) { liball = false;break; }
    }
    if (liball) { 
        this.status = 0;
        //--- Callback to ow send that all module is loaded 
        if (this.onfinish) {
            this.onfinish.func.apply(this.onfinish.scope,[this]);
        }
    }
};


//--- ow Class ---
function owClass() {
    this.libs = [];
    this.mainfunc = false;
    this.HTML = {};
    this.JSON = {};
}

//--- Commom house keeping function --- 
owClass.prototype.id = function(id) { return document.getElementById(id); };
owClass.prototype.class = function(classname) { return document.getElementsByClassName(classname); } ;
owClass.prototype.create = function(tag) { return document.createElement(tag); };
owClass.prototype.getStyle = function(el,styleProp) {
    var elstyle = "";
    if (el.currentStyle) {
        elstyle = el.currentStyle[styleProp];
    } else if (window.getComputedStyle) {
        elstyle = document.defaultView.getComputedStyle(el,null).getPropertyValue(styleProp);
    }
    return elstyle;
};


owClass.prototype.init = function(mainfunc) {
    this.mainfunc = mainfunc;
    for (var i =0; i < this.libs.length; i++) {
        this.libs[i].init( this, { scope:this,func:this.onlibloaded } );
    }
};

owClass.prototype.initWithConfig = function(mainfunc,libs) {
    console.log("init ow with config from "+ libs.length  + " lib");
    this.mainfunc = mainfunc;
    //--- Create Lib ---
    for (var i =0; i < libs.length; i++) {
        var lib = new libsClass();
        if (libs[i].libtype === "ow") {
            console.log("OW lib create "  + libs[i].libname + " ->" + libs[i].location + " have " + libs[i].modules.length);
            lib.createowLib(libs[i].libname,
                            libs[i].location,
                            libs[i].modules );
        }  else if (libs[i].libtype === "js") {    
            console.log("ESS(JS) lib create "  + libs[i].libname + " ->" + libs[i].location + " have " + libs[i].modules.length);
            lib.createessLib(libs[i].libname,
                            libs[i].location,
                            libs[i].modules );
        } else if (libs[i].libtype === "html") { 
            console.log("HTML lib create "  + libs[i].libname + " ->" + libs[i].location + " have " + libs[i].modules.length);
            lib.createhtmlLib(libs[i].libname,
                              libs[i].location,
                              libs[i].modules );
        } else if (libs[i].libtype === "json") { 
            console.log("JSON lib create "  + libs[i].libname + " ->" + libs[i].location + " have " + libs[i].modules.length);
            lib.createJSONLib(libs[i].libname,
                              libs[i].location,
                              libs[i].modules );
        } else if (libs[i].libtype === "service") { 
            console.log("Service lib create "  + libs[i].location);
            lib.createServiceLib(libs[i].libname,
                                 libs[i].location,
                                 libs[i].modules );
        } else {
            /*
            console.log("ESS lib create "  + libs[i].libname + " ->" + libs[i].location + " have " + libs[i].modules.length);
            lib.createessLib(libs[i].libname,
                            libs[i].location,
                            libs[i].modules );
            */
        }
        
        this.libs.push(lib);
    }
    //--- Load Lib ---
    for (var i =0; i < this.libs.length; i++) {
        this.libs[i].init( this, { scope:this,func:this.onlibloaded } );
    }
};

owClass.prototype.onlibloaded = function(lib) {
    console.log("Lib load finished : " + lib.libname);
    lib.status = 0;

    if (lib.libtype == "html") {

        if (!this.HTML[lib.libname]) {
            this.HTML[lib.libname] = {};
        }

        for (var i=0; i < lib.modules.length; i++) {
            var module = lib.modules[i]
            this.HTML[lib.libname][module.modulename] = lib.HTML[module.modulename];
        }
    }
    

    if (lib.libtype == "json") {
        if (!this.JSON[lib.libname]) {
            this.JSON[lib.libname] = {};
        }

        for (var i=0; i < lib.modules.length; i++) {
            var module = lib.modules[i]
            this.JSON[lib.libname][module.modulename] = lib.JSON[module.modulename];
        }
    }

    //--- check  finish ---
    var loadall = true;
    for (var i=0;i<this.libs.length;i++) {
        if (this.libs[i].status !== 0) { loadall = false;break; }
    }
    if (loadall) { 
        this.start();
    }
};

owClass.prototype.start = function() {
    this.mainfunc.func.apply(this.mainfunc.scope,[]);
};