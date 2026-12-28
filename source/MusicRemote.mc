import Toybox.Application;
import Toybox.Lang;
import Toybox.WatchUi;

class MusicRemote extends Application.AppBase {
    function initialize() {
        AppBase.initialize();
    }

    function getInitialView() as [Views] or [Views, InputDelegates] {
        var view = new RemoteView();
        return [view, new RemoteKeys(view)];
    }
}

class RemoteKeys extends WatchUi.BehaviorDelegate {
    private var _view as RemoteView;

    function initialize(view as RemoteView) {
        BehaviorDelegate.initialize();
        _view = view;
    }

    function onSelect() as Boolean {
        _view.send();
        return true;
    }

    function onBack() as Boolean {
        WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
        return true;
    }
}
