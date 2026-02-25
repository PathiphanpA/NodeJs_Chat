/*
    Moro View
    Core: Moro SDK 1.0
    21 Apr 2017
    by kittichart
    update 12 Aug 2017
*/

// new view object for MORO SDK
function mview() {
    this.config = false;
    this.delegates = [];
    this.el = false; // DOM Element pointer
    if (arguments.length > 0) {
        this.init.apply(this,arguments);
    }

    this.linkViews = [];
}

/*
 * config = { tag:"",id:"",className:"" ,href:"",text:"",
 *            src:"",style:"",alt:"",title:"",
 *            capture:"",delegate:"" }
 *
 * or = DOM Element
 */

mview.prototype.init = function() {
    if (arguments.length > 0) {
        var keyarg = arguments[0];

        //console.log(keyarg.constructor.name);
        if (keyarg.constructor.name ===  "HTMLDivElement" ||
            keyarg.constructor.name ===  "HTMLDocument" ||
            keyarg.constructor.name ===  "HTMLImageElement" ||
            keyarg.constructor.name ===  "HTMLSpanElement" ||
            keyarg.constructor.name ===  "HTMLInputElement" ||
            keyarg.constructor.name ===  "HTMLSelectElement" ||
            keyarg.constructor.name ===  "HTMLTextAreaElement" ||
            keyarg.constructor.name ===  "HTMLTableSectionElement" ||
            keyarg.constructor.name ===  "HTMLBodyElement" ||
            keyarg.constructor.name ===  "HTMLAudioElement" ||
            keyarg.constructor.name ===  "HTMLHeadingElement" ||
            keyarg.constructor.name ===  "HTMLButtonElement" ) {
            this.initByDOM(keyarg,arguments[1]);
        } else if (keyarg.constructor.name === "Object")  {
            this.initByConfig(keyarg,arguments[1]);
        } else if (keyarg.constructor.name === "String")  {
            this.initByHTML(keyarg,arguments[1]);
        }  else {
            console.log("Miss->" + keyarg.constructor.name);
        }
    }
};

/* Init Mview by HTML text
 * and Config Object optional
*/
mview.prototype.initByHTML = function(html,config) {
    var viewconfig = config || {};

    var template = document.createElement('template');
    template.innerHTML = html;
    //--- add only first node ---
    this.el = template.content.childNodes[0];

    viewconfig["id"] = this.el.id;
    viewconfig["className"] = this.el.className;
    this.initByConfig(viewconfig);
};


/* Init Mview by Dom Element
 * and Config Object optional
*/
mview.prototype.initByDOM = function(domel,config) {
     var viewconfig = config || {};
     this.el = domel;

     viewconfig["id"] = domel.id;
     viewconfig["className"] = domel.className;

     this.initByConfig(viewconfig);
};

/* Init Mview by Config Object
*/
mview.prototype.initByConfig = function(config) {
    this.config = config;

    // Create TAG
    if (!this.el) {
        if (typeof config.tag !== "undefined") {
            if (config.tag.length > 0) {
                this.el = document.createElement(config.tag);
            } else {
                this.el = document.createElement("div");
            }
        } else {
            this.el = document.createElement("div");
        }
    }

    // Add css Class
    if (typeof config.className !== "undefined") { this.el.className = config.className ; }

    // Add style text property
    if (typeof config.style !== "undefined") {
        this.el.style.cssText = config.style;
    }

    // Add Background Color
    if (typeof config.bgColor !== "undefined")  {
        this.setbgcolor(config.bgColor);
    }

    // Add text Node
    if (typeof config.text !== "undefined") {
        var text = document.createTextNode(config.text);
        this.el.appendChild(text);
    }

    // Add First Node list
    if (typeof config.first !== "undefined") {
        this.addAt(config.first,0);
    }
    // Add Node list
    if (typeof config.add !== "undefined") {
        this.add(config.add);
    }

    // Add type property if it is TAG 'INPUT'
    if (typeof config.type !== "undefined") {
        if (this.el.tagName === "INPUT") {
            this.el.type = config.type;
        }
    }

    // Add Name property if it is TAG 'INPUT'
    if (typeof config.name !== "undefined") {
        if (this.el.tagName === "INPUT") {
            this.el.name = config.name;
        }
    }

    // Add value if it is TAG 'INPUT'
    if (typeof config.value !== "undefined") {
        if (this.el.tagName === "INPUT") {
            this.el.value = config.value;
        }
    }

    // Add checked if it is TAG 'INPUT'
    if (typeof config.checked !== "undefined") {
        if (this.el.tagName === "INPUT") {
            this.el.checked = config.checked;
        }
    }

    // Add href property if it is TAG 'A'
    if (typeof config.href !== "undefined") {
        if (this.el.tagName === "A") {
            this.el.href = config.href;
        }
    }

    // Add src property if it is TAG 'img'
    if (typeof config.src !== "undefined") {
        //if (this.el.tagName === "IMG") {
            this.el.src = config.src;
        //}
    }

    // Add src property if it is TAG 'img'
    if (typeof config.srcset !== "undefined") {
        if (this.el.tagName === "IMG") {
            this.el.srcset = config.srcset;
        }
    }

    // Add alt property if it is TAG 'img'
    if (typeof config.alt !== "undefined") {
        if (this.el.tagName === "IMG") {
            this.el.alt = config.alt;
        }
    }

    // Add title property
    if (typeof config.title !== "undefined") {
        this.el.title = config.title;
    }

    // Capture Event setting
    if (typeof config.capture !== "undefined") {
        this.setcapture(config.capture);
    }

    // Delegate Setting
    if (typeof config.delegate !== "undefined") {
        this.adddelegate(config.delegate);
    }
};


/* Adding Elements
   add(m_view)
   add(Array of Elements)
   add(DOM)
   add(multiple elements)
*/

mview.prototype.add = function(el) {
    if (arguments.length > 1) {
        // Recurrsive add
        for (var i=0;i < arguments.length;i++) {
            this.add(arguments[i]);
        }
    } else {
        if (Array.isArray(el)) {
            // Array adding
            for (var i=0;i < el.length;i++) {
                this.add(el[i]);
            }
        } else {
            // Single Parameter Adding
            if (el.constructor.name === "mview") {
                //--- MVIEW Elements
                this.el.appendChild(el.el);
            } else if(el.constructor.name === "String") {
                this.el.appendChild(document.createTextNode(el));
            } else {
                //--- Dom Elements
                this.el.appendChild(el);
            }
        }
    }
};

// Adding element at specific position
// support multiple elements
mview.prototype.addAt = function(el,index) {
    var nodes = this.el.childNodes;

    if (Array.isArray(el)) {
        for (var i=0;i < el.length;i++) {
            this.addAt(el[i],i);
        }
    } else {
        if (nodes.length > 0) {
            if (el.constructor.name === "mview") {
                //--- MVIEW Elements
                this.el.insertBefore(el.el,nodes[index]);
            } else if (el.constructor.name === "String") {
                this.el.insertBefore(document.createTextNode(el),nodes[index]);
            } else {
                //--- Dom Elements
                this.el.insertBefore(el,nodes[index]);
            }
        } else {
            //--- Simple add node if no node exist
            this.add(el);
        }
    }
};

mview.prototype.setbgcolor = function(color) {
    if (color.length > 0) {
        this.el.style.backgroundColor = color;
    } else {
        this.el.style.backgroundColor = "transparent";
    }
};

//--- Set the Event to monitor ---
//--- parameter is event string ---
mview.prototype.setcapture = function(event) {
    //console.log(event);
    if (Array.isArray(event)) {
        for (var i=0;i < event.length;i++) {
            this.setcapture(event[i]);
        }
    } else {
        //console.log(this.el.id + ":" + event);
        var func = this.eventcapture;
        var scope = this;
        if (this.el.addEventListener) {
            this.el.addEventListener(event,function(e){
                func.apply(scope,[e]);
            } ,false);
            } else if (this.el.attachEvent) {
                this.el.attachEvent('on'+event, function (e) {
                    func.apply(scope,[e]);
            });
        }
    }
};

mview.prototype.callback = function(context,func) {
    return function(e) {
        return func.apply(context,[e]);
    };
};

// delegate object
mview.prototype.adddelegate = function(delegate) {
    this.delegates.push(delegate);
};

// Add Class CSS
mview.prototype.addclass = function(classname) {
    if (Array.isArray(classname)) {
        for (var i=0;i < classname.length;i++) {
            this.el.classList.add(classname[i]);
        }
    } else {
        this.el.classList.add(classname);
    }
};

// Clear Class CSS
mview.prototype.clearclass = function(classname) {
    if (Array.isArray(classname)) {
        for (var i=0;i < classname.length;i++) {
            this.el.classList.remove(classname[i]);
        }
    } else {
        this.el.classList.remove(classname);
    }
    //--- trigger reset animation transition
    void this.el.offsetWidth;
};

//--- private when capture all events ---
mview.prototype.eventcapture = function(e) {
    //console.log(this.delegates);
    if (this.delegates.length > 0) {
        for (var i=0;i<this.delegates.length;i++) {
            this.delegates[i].getevent(e,this);
        }
    }
};

//--- get dimension ---
mview.prototype.getdimension = function() {
    return { wd:this.el.clientWidth,hg:this.el.clientHeight };
};

mview.prototype.setdimension = function(dim) {
    if (typeof dim.marginX !== "undefined") { this.el.style.marginLeft = dim.marginX + "px"; }
    if (typeof dim.marginY !== "undefined") { this.el.style.marginTop = dim.marginY + "px"; }

    if (typeof dim.left !== "undefined") { this.el.style.left = dim.left + "px"; }
    if (typeof dim.top !== "undefined") { this.el.style.top = dim.top + "px"; }
    if (typeof dim.wd !== "undefined") { this.el.style.width = dim.wd + "px"; }
    if (typeof dim.hg !== "undefined") { this.el.style.height = dim.hg + "px"; }
};

//--- data bind ---

//--- fill data text ---
mview.prototype.bind = function(item,delegate,option) {

    if (!option) {
        // if Blank set all option
        option = ["data_text","data_img","data_link","data_check","data_func","data_view"];
    }

    if (option.indexOf("data_text") > -1) {
        var eltext = this.el.getElementsByClassName("data_text");

        for (var j=0;j<eltext.length;j++) {
            var fl = eltext[j].getAttribute("bind");
            eltext[j].innerHTML = item[fl];
        }
    }

    //--- fill data img ---
    if (option.indexOf("data_img") > -1) {
        var elimg = this.el.getElementsByClassName("data_img");

        if (elimg.length > 0) {
            for (var j=0;j<elimg.length;j++) {
                var fl = elimg[j].getAttribute("bind");

                if (item[fl]) {

                    if (item[fl].length > 0) {
                        elimg[j].src = item[fl][0];

                        var srcset = "";

                        if (item[fl].length > 1) {
                            if (item[fl][1].length > 0) {
                                srcset = item[fl][1] + ' 2x';
                            }
                        }

                        if (item[fl].length > 2) {
                            if (srcset.length > 0) {
                                srcset = srcset + ',';
                            }
                            if (item[fl][2].length > 0) {
                                srcset = srcset + item[fl][2] + ' 3x';
                            }
                        }

                        if (srcset.length > 0) {
                            //--- add srcset to property ---
                            //elimg[j].setAttribute("srcset",srcset);
                            console.log(srcset);
                            elimg[j].srcset = srcset;
                        }
                    }
                } else {
                    elimg[j].style.display = "none";
                }
            }
        } else {

        }
    }

    //--- data check ---
    if (option.indexOf("data_check") > -1) {
        var elcheck = this.el.getElementsByClassName("data_check");

        for (var j=0;j<elcheck.length;j++) {
            var linkfield = elcheck[j].getAttribute("bind");
            var valuefield = elcheck[j].getAttribute("data");
            var link = "";

            if (linkfield) {
                link = item[linkfield];
            }

            if (valuefield) {
                //console.log(":" + item[valuefield]);
                elcheck[j].checked = item[valuefield];
            }

            elcheck[j].setAttribute("href",link);
            //--- make button to mview ---
            var check = new mview(elcheck[j] ,
                { capture:"click" , delegate:delegate});
        }
    }
    //--- data link ---
    if (option.indexOf("data_link") > -1) {
        this.linkViews = [];

        var ellink = this.el.getElementsByClassName("data_link");
        for (var j=0;j<ellink.length;j++) {
            var linkfield = ellink[j].getAttribute("bind");
            var link = item[linkfield];

            ellink[j].setAttribute("href",link);
            //--- make button to mview ---
            var button = new mview(ellink[j] ,
                { capture:"click" , delegate:delegate});
            this.linkViews.push(button);
        }
    }

    //--- data func ---
    if (option.indexOf("data_func") > -1) {
        console.log("data func");
        this.funcViews = {};

        var ellink = this.el.getElementsByClassName("data_func");
        for (var j=0;j<ellink.length;j++) {
            var func = ellink[j].getAttribute("func");

            if (!this.funcViews[func]) {
                this.funcViews[func] = [];
            }
            //--- make button to mview ---
            var button = new mview(ellink[j] ,
                { capture:"click" , delegate:delegate});

            this.funcViews[func].push(button);
        }

        console.log(this.funcViews);
    }

    //--- data view ---
    if (option.indexOf("data_view") > -1) {
        console.log("data view");
        this.dataViews = {};

        var ellink = this.el.getElementsByClassName("data_view");
        for (var j=0;j<ellink.length;j++) {
            var func = ellink[j].getAttribute("func");

            if (!this.dataViews[func]) {
                this.dataViews[func] = [];
            }
            //--- make button to mview ---
            var button = new mview(ellink[j]);

            this.dataViews[func].push(button);
        }

        console.log(this.dataViews);
    }

};