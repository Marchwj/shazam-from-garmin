import Toybox.Attention;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.System;
import Toybox.Timer;
import Toybox.WatchUi;

class RemoteView extends WatchUi.View {
    private var _gate as RequestGate;
    private var _timer as Timer.Timer;
    private var _current as Number = 0;
    private var _status as String = "Ready";
    private var _hint as String = "GPS: Send";
    private var _first as Boolean = true;

    function initialize() {
        View.initialize();
        _gate = new RequestGate();
        _timer = new Timer.Timer();
    }

    function onShow() as Void {
        // Returning from a notification must never launch a second search.
        if (_first) {
            _first = false;
            send();
        }
    }

    function send() as Void {
        if (!System.getDeviceSettings().phoneConnected) {
            if (!_gate.isBusy()) {
                showState("No phone", "Check Bluetooth");
            }
            return;
        }
        var id = _gate.begin(System.getTimer());
        if (id == null) {
            return;
        }
        _current = id;
        showState("Sending", "Please wait");
        _timer.start(method(:timeout), 15000, false);
        try {
            new Trigger(self, id).start();
        } catch (ex) {
            complete(id, false, "Send failed");
        }
    }

    function timeout() as Void {
        complete(_current, false, "Timed out");
    }

    function complete(id as Number, ok as Boolean, status as String) as Void {
        if (!_gate.finish(id)) {
            return;
        }
        _timer.stop();
        showState(status, ok ? "GPS: Again" : "GPS: Retry");
        if (ok && Attention has :vibrate) {
            Attention.vibrate([new Attention.VibeProfile(60, 120)]);
        }
    }

    private function showState(status as String, hint as String) as Void {
        _status = status;
        _hint = hint;
        WatchUi.requestUpdate();
    }

    function onUpdate(dc as Dc) as Void {
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        // The small circular window is centered at (144, 31) on Instinct 2.
        var bars = [4, 10, 18, 8, 14, 8, 4];
        for (var i = 0; i < bars.size(); i++) {
            dc.fillRectangle(124 + i * 6, 31 - bars[i], 4, bars[i] * 2);
        }
        center(dc, 60, 31, Graphics.FONT_SMALL, "SHAZAM");
        center(dc, 60, 54, Graphics.FONT_XTINY, Trigger.LABEL);
        dc.drawLine(18, 72, 157, 72);
        center(dc, 88, 98, Graphics.FONT_MEDIUM, _status);
        center(dc, 88, 135, Graphics.FONT_TINY, _hint);
    }

    private function center(dc as Dc, x as Number, y as Number, font as FontDefinition, text as String) as Void {
        dc.drawText(x, y, font, text, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
    }
}
