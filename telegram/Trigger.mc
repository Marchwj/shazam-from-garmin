import Toybox.Communications;
import Toybox.Lang;

class Trigger {
    static const LABEL = "TELEGRAM";
    private var _view as RemoteView;
    private var _id as Number;

    function initialize(view as RemoteView, id as Number) {
        _view = view;
        _id = id;
    }

    function start() as Void {
        var options = {
            :method => Communications.HTTP_REQUEST_METHOD_POST,
            :headers => {"Content-Type" => Communications.REQUEST_CONTENT_TYPE_URL_ENCODED},
            :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
        };
        var body = {"chat_id" => Personal.CHAT, "text" => Personal.MARKER};
        Communications.makeWebRequest(
            "https://api.telegram.org/bot" + Personal.TOKEN + "/sendMessage",
            body, options, method(:onReply)
        );
    }

    function onReply(code as Number, data as Dictionary or String or Null) as Void {
        if (code == 200 && data instanceof Dictionary && data["ok"] == true) {
            _view.complete(_id, true, "Sent");
        } else {
            _view.complete(_id, false, code == 200 ? "Bad reply" : "Error " + code.toString());
        }
    }
}
