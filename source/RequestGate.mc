import Toybox.Lang;

// Keep a late response from completing a newer request after a timeout.
class RequestGate {
    private var _sequence as Number = 0;
    private var _busy as Boolean = false;
    private var _lastStart as Number?;

    function initialize() {
        _lastStart = null;
    }

    function isBusy() as Boolean {
        return _busy;
    }

    function begin(now as Number) as Number? {
        var last = _lastStart;
        if (_busy || (last != null && now - last < 3000)) {
            return null;
        }
        _lastStart = now;
        _busy = true;
        _sequence += 1;
        return _sequence;
    }

    function finish(id as Number) as Boolean {
        if (!_busy || _sequence != id) {
            return false;
        }
        _busy = false;
        return true;
    }
}
