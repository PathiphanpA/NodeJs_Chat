/*
    Moro System
    Core: Moro SDK 1.5
    3 Sep 2020
    by kittichart
    update 3 Sep 2020
*/

// new System object for MORO SDK
function msys() {
    
}

//--- with language system ---
msys.prototype.findpath = function(pagename) {
    var result = {
        lang:"th",
        sub:"",
        pagename:pagename,
        before:"",
        after:""
    };

    //-- find page name ---
    
    var str = window.location.pathname;

    console.log(str);


    var pgpos = str.indexOf("/" + pagename, 0);
    if (pgpos < 0) { pgpos = str.length }

    console.log(pgpos);

    var beforestr = str.substr(0,pgpos);
    var endstr = str.substr(pgpos + pagename.length + 1);

    result.before = beforestr;
    result.after = endstr;

    if (beforestr.length > 1) {
        var bpos = beforestr.indexOf("/", 0);
        bpos = bpos + 1;
        var epos = beforestr.indexOf("/", bpos);
        if (epos == -1)  { epos = beforestr.length}
        var lang = beforestr.substr(bpos ,epos-bpos);

        result.lang = lang;
    }

    return result;
};