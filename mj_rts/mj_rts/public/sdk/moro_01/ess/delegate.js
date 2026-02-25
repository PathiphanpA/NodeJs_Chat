/*
    Moro Delegate
    Core: Moro SDK 1.0
    21 Apr 2017
    by kittichart
    update 12 Aug 2017
*/

function delegate() {
    this.connectors = [];
    //--- new object with arguments
    if (arguments.length > 0) {
        this.addconnector.apply(this,arguments);
    }
}

/* Adding connector 
 * connector Object = { filter, scope , func } 
   addconnector(connector)
   addconnector(connector,connector,...) 
   addconnector(Array of connectors)
*/
delegate.prototype.addconnector = function(connector) {
    if (arguments.length > 1) {
        // Recurrsive add
        for (var i=0;i < arguments.length;i++) {
            this.addconnector(arguments[i]);
        }
    } else {
        if (Array.isArray(connector)) {
            // Array adding
            for (var i=0;i < connector.length;i++) {
                this.add(connector[i]);
            }
        } else {
            //console.log("connector:" + connector.filter);
            this.connectors.push(connector);
        }
    }
};

delegate.prototype.getevent = function(e,el) {
    //console.log(e);
    //console.log(e.constructor.name);

    if (this.connectors.length > 0) {
        for (var i=0;i<this.connectors.length;i++) {
            var connector = this.connectors[i];
            
            if (connector.filter === "event") {
                //alert("event:" + e.constructor.name);
                if (e.constructor.name === "Event" || 
                    e.constructor.name === "XMLHttpRequestProgressEvent") {
                    connector.func.apply(connector.scope,[e,el]);
                }
            }
            
            if (connector.filter === "keyboard") {
                if (e.constructor.name === "KeyboardEvent") {
                    connector.func.apply(connector.scope,[e,el]);
                }
            }

            if (connector.filter === "mouse") {
                if (e.constructor.name === "MouseEvent" || 
                    e.constructor.name === "PointerEvent") {
                    connector.func.apply(connector.scope,[e,el]);
                }
            }

            if (connector.filter === "touch") {
                if (e.constructor.name === "TouchEvent") {
                    connector.func.apply(connector.scope,[e,el]);
                }
            }
            
            if (connector.filter === "animation") {
                if (e.constructor.name === "AnimationEvent") {
                    connector.func.apply(connector.scope,[e,el]);
                }
            }
            
            if (connector.filter === "progress") {
                //alert("progress:" + e.constructor.name);
                
                if (e.constructor.name === "ProgressEvent" || 
                    e.constructor.name === "XMLHttpRequestProgressEvent") {
                    connector.func.apply(connector.scope,[e,el]);
                }
            }
            
            if (connector.filter === "all") {
                connector.func.apply(connector.scope,[e,el]);
            }
        }
    }
};


