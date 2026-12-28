import Toybox.Communications;
import Toybox.Lang;

class Trigger {
    static const LABEL = "CONNECT";
    private var _view as RemoteView;
    private var _id as Number;

    function initialize(view as RemoteView, id as Number) {
        _view = view;
        _id = id;
    }

    function start() as Void {
        // The notification itself is the signal. Opening its link is optional.
        Communications.openWebPage("https://github.com/Marchwj/shazam-from-garmin", null, null);
        // No delivery receipt is available for this API.
        _view.complete(_id, true, "Requested");
    }
}
