import Toybox.Lang;
import Toybox.Test;

(:test)
class CountingView extends RemoteView {
    var requests as Number = 0;

    function initialize() {
        RemoteView.initialize();
    }

    function send() as Void {
        requests += 1;
    }
}

(:test)
function sendOnceOnLaunch(logger as Logger) as Boolean {
    var view = new CountingView();
    view.onShow();
    Test.assertEqual(1, view.requests);
    view.onHide();
    view.onShow();
    Test.assertEqual(1, view.requests);
    return true;
}

(:test)
function gpsKeyRequestsAnotherSearch(logger as Logger) as Boolean {
    var view = new CountingView();
    var keys = new RemoteKeys(view);
    view.onShow();
    Test.assert(keys.onSelect());
    Test.assertEqual(2, view.requests);
    return true;
}
