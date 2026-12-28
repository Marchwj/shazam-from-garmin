import Toybox.Lang;
import Toybox.Test;

(:test)
function ignoreRepeatedPresses(logger as Logger) as Boolean {
    var gate = new RequestGate();
    Test.assertEqual(1, gate.begin(0));
    Test.assert(gate.begin(200) == null);
    Test.assert(gate.finish(1));
    Test.assert(gate.begin(2999) == null);
    Test.assertEqual(2, gate.begin(3000));
    return true;
}

(:test)
function discardLateResponse(logger as Logger) as Boolean {
    var gate = new RequestGate();
    gate.begin(100);
    Test.assert(gate.begin(12000) == null);
    Test.assert(gate.finish(1));
    Test.assertEqual(2, gate.begin(16000));
    Test.assert(!gate.finish(1));
    Test.assert(gate.isBusy());
    Test.assert(gate.finish(2));
    Test.assert(!gate.finish(2));
    return true;
}
