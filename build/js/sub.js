"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;

var _fs = require("fs");

var _react = _interopRequireDefault(require("react"));

var _antd = require("antd");

var _reactJsonView = _interopRequireDefault(require("react-json-view"));

var _ = _interopRequireWildcard(require("lodash"));

var mqtt = _interopRequireWildcard(require("mqtt"));

var protobuf = _interopRequireWildcard(require("protobufjs"));

var _TextArea = _interopRequireDefault(require("antd/lib/input/TextArea"));

var _icons = require("@ant-design/icons");

var _storage = require("../lib/storage");

var _Form = _interopRequireDefault(require("antd/lib/form/Form"));

function _getRequireWildcardCache() { if (typeof WeakMap !== "function") return null; var cache = new WeakMap(); _getRequireWildcardCache = function _getRequireWildcardCache() { return cache; }; return cache; }

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } if (obj === null || _typeof(obj) !== "object" && typeof obj !== "function") { return { "default": obj }; } var cache = _getRequireWildcardCache(); if (cache && cache.has(obj)) { return cache.get(obj); } var newObj = {}; var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null; if (desc && (desc.get || desc.set)) { Object.defineProperty(newObj, key, desc); } else { newObj[key] = obj[key]; } } } newObj["default"] = obj; if (cache) { cache.set(obj, newObj); } return newObj; }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }

function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }

function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && Symbol.iterator in Object(iter)) return Array.from(iter); }

function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }

function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }

function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }

function _createForOfIteratorHelper(o, allowArrayLike) { var it; if (typeof Symbol === "undefined" || o[Symbol.iterator] == null) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = o[Symbol.iterator](); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }

function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }

function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }

function _typeof(obj) { "@babel/helpers - typeof"; if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") { _typeof = function _typeof(obj) { return typeof obj; }; } else { _typeof = function _typeof(obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }; } return _typeof(obj); }

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } }

function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); return Constructor; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function"); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, writable: true, configurable: true } }); if (superClass) _setPrototypeOf(subClass, superClass); }

function _setPrototypeOf(o, p) { _setPrototypeOf = Object.setPrototypeOf || function _setPrototypeOf(o, p) { o.__proto__ = p; return o; }; return _setPrototypeOf(o, p); }

function _createSuper(Derived) { var hasNativeReflectConstruct = _isNativeReflectConstruct(); return function _createSuperInternal() { var Super = _getPrototypeOf(Derived), result; if (hasNativeReflectConstruct) { var NewTarget = _getPrototypeOf(this).constructor; result = Reflect.construct(Super, arguments, NewTarget); } else { result = Super.apply(this, arguments); } return _possibleConstructorReturn(this, result); }; }

function _possibleConstructorReturn(self, call) { if (call && (_typeof(call) === "object" || typeof call === "function")) { return call; } return _assertThisInitialized(self); }

function _assertThisInitialized(self) { if (self === void 0) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return self; }

function _isNativeReflectConstruct() { if (typeof Reflect === "undefined" || !Reflect.construct) return false; if (Reflect.construct.sham) return false; if (typeof Proxy === "function") return true; try { Date.prototype.toString.call(Reflect.construct(Date, [], function () {})); return true; } catch (e) { return false; } }

function _getPrototypeOf(o) { _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf : function _getPrototypeOf(o) { return o.__proto__ || Object.getPrototypeOf(o); }; return _getPrototypeOf(o); }

var Sub = /*#__PURE__*/function (_React$Component) {
  _inherits(Sub, _React$Component);

  var _super = _createSuper(Sub);

  function Sub(props) {
    var _this;

    _classCallCheck(this, Sub);

    _this = _super.call(this, props);
    _this.state = {
      timeLines: [],
      content: '',
      client: null,
      protoRoot: null,
      pause: false,
      protoType: null,
      drawerVisible: false,
      pauseIcon: /*#__PURE__*/_react["default"].createElement(_icons.PauseCircleTwoTone, {
        twoToneColor: "#eb2f96"
      }),
      pauseText: '暂停',
      contentMaxHeigth: 670
    };
    _this.componentDidMount = _this.componentDidMount.bind(_assertThisInitialized(_this));
    _this.componentWillUnmount = _this.componentWillUnmount.bind(_assertThisInitialized(_this));
    _this.publish = _this.publish.bind(_assertThisInitialized(_this));
    _this.timeLineClicked = _this.timeLineClicked.bind(_assertThisInitialized(_this));
    _this.resize = _this.resize.bind(_assertThisInitialized(_this));
    _this.transTs2String = _this.transTs2String.bind(_assertThisInitialized(_this));
    console.log('height = ', _this.state.contentMaxHeigth);
    return _this;
  }

  _createClass(Sub, [{
    key: "resize",
    value: function resize() {
      this.setState({
        contentMaxHeigth: window.innerHeight - 260
      }); // console.log('height = ', Math.max(window.innerHeight - 280, 670))
    }
  }, {
    key: "transTs2String",
    value: function transTs2String(content) {
      // console.log(content);
      // if (content.ts && typeof content.ts === 'object' && typeof content.ts.toInt === 'function') {
      //     content.ts = new Date(content.ts.toInt()).toLocaleTimeString();
      // } else {
      if (_typeof(content) === 'object') {
        for (var _i = 0, _Object$keys = Object.keys(content); _i < _Object$keys.length; _i++) {
          var key = _Object$keys[_i];
          // console.log(key, content)
          var value = content[key];

          if (key === 'ts' && _typeof(value) === 'object' && typeof value.toNumber === 'function') {
            console.log('ts = ', value.toNumber(), new Date(value.toNumber()));
            content[key] = new Date(value.toNumber()).toLocaleString();
          }

          if (value instanceof Array) {
            var _iterator = _createForOfIteratorHelper(value),
                _step;

            try {
              for (_iterator.s(); !(_step = _iterator.n()).done;) {
                var item = _step.value;
                this.transTs2String(item);
              }
            } catch (err) {
              _iterator.e(err);
            } finally {
              _iterator.f();
            }
          }
        }
      } // }

    }
  }, {
    key: "componentDidMount",
    value: function () {
      var _componentDidMount = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee() {
        var _this2 = this;

        var gpb, msgRoot, protoType, client;
        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                window.addEventListener('resize', this.resize);

                if (!(this.props.type === 'gpb')) {
                  _context.next = 6;
                  break;
                }

                _context.next = 4;
                return _storage.gpbDb.findOneSync({
                  _id: this.props.gpb
                });

              case 4:
                gpb = _context.sent;

                if (!gpb) {
                  _antd.notification.error({
                    message: "GPB\u6587\u4EF6\u9519\u8BEF",
                    description: '未找到对应的gpb文件记录,可能是相应的gpb文件被删除',
                    duration: 0
                  });
                } else {
                  if (!(0, _fs.existsSync)(gpb.path)) {
                    _antd.notification.error({
                      message: "GPB\u6587\u4EF6\u9519\u8BEF",
                      description: "GPB\u6587\u4EF6\u4E0D\u5B58\u5728: ".concat(gpb.path),
                      duration: 0
                    });
                  } else {
                    try {
                      msgRoot = protobuf.loadSync(gpb.path);
                      this.setState({
                        protoRoot: msgRoot
                      });

                      try {
                        protoType = this.state.protoRoot.lookupType(this.props.messageType);
                        this.setState({
                          protoType: protoType
                        });
                      } catch (e) {
                        _antd.notification.error({
                          message: "GP\u7C7B\u578B\u52A0\u8F7D",
                          description: "GPB\u7C7B\u578B\u52A0\u8F7D\u5931\u8D25: ".concat(this.props.messageType, ",\u53EF\u80FD\u662Fgpb\u4E2D\u6CA1\u6709\u5B9A\u4E49\u8BE5\u7C7B\u578B\u6D88\u606F\uFF0C\u8BF7\u68C0\u67E5"),
                          duration: 0
                        });
                      }
                    } catch (e) {
                      _antd.notification.error({
                        message: "GPB\u52A0\u8F7D\u5931\u8D25",
                        description: "GPB\u52A0\u8F7D\u5931\u8D25: ".concat(gpb.path, ",\u53EF\u80FD\u6CA1\u6709\u8BFB\u53D6\u6743\u9650\u6216\u4E0D\u662F\u5408\u6CD5\u7684gpb\u6587\u4EF6"),
                        duration: 0
                      });
                    }
                  }
                }

              case 6:
                client = mqtt.connect("mqtt://".concat(this.props.ip, ":").concat(this.props.port), {
                  clean: true
                });
                client.on('connect', function () {
                  _antd.notification.success({
                    message: '连接成功 ...'
                  });

                  client.subscribe(_this2.props.topic, {
                    qos: 1
                  }, function (err) {
                    if (err) {
                      _antd.notification.error({
                        message: '订阅失败',
                        description: err.message
                      });
                    } else {
                      _antd.notification.success({
                        message: '订阅成功'
                      });
                    }
                  });
                });
                client.on('error', function (err) {
                  _antd.notification.error({
                    message: '发生错误',
                    description: err.message
                  });
                });
                client.on('message', function (topic, msg) {
                  if (_this2.state.pause) {
                    return;
                  }

                  var message = null;

                  if (_this2.state.timeLines.length > 500) {
                    _this2.setState({
                      timeLines: _this2.state.timeLines.slice(0, 500)
                    });
                  }

                  if (_this2.props.type === 'json') {
                    try {
                      message = JSON.parse(msg.toLocaleString());
                    } catch (e) {
                      message = msg.toLocaleString();
                    }
                  } else if (_this2.props.type === 'gpb' && _this2.state.protoType) {
                    try {
                      // const messageType = this.state.protoRoot.lookupType(this.props.messageType);
                      message = _this2.state.protoType.decode(msg);
                    } catch (e) {
                      message = msg.toLocaleString();
                    }
                  } else {
                    message = msg.toLocaleString();
                  } // console.log('message = ', message);


                  _this2.transTs2String(message);

                  var time = new Date().toLocaleTimeString();
                  var content = null;

                  if (_typeof(message) === 'object') {
                    content = /*#__PURE__*/_react["default"].createElement(_reactJsonView["default"], {
                      src: message
                    });
                  } else if (typeof message === 'string') {
                    try {
                      var tempObj = JSON.parse(message);
                      content = /*#__PURE__*/_react["default"].createElement(_reactJsonView["default"], {
                        src: tempObj
                      });
                    } catch (e) {
                      content = message;
                    }
                  } else {
                    content = message;
                  } // if (typeof content === 'object') {
                  // if (content.ts && typeof content.ts === 'object' && typeof content.ts.toInt === 'function') {
                  //     content.ts = new Date(content.ts.toInt()).toLocaleTimeString();
                  // }
                  // for (let key of content) {
                  //     const value = content[key];
                  //     if (key === 'ts' && typeof value === 'object' && value.ts && typeof value.ts === 'object' && typeof value.ts.toInt === 'function') {
                  //         content[key] = new Date(value.ts.toInt()).toLocaleTimeString();
                  //     }
                  // }
                  // }


                  _this2.setState({
                    timeLines: [{
                      topic: topic,
                      time: time,
                      key: time + Math.random().toString(32).substring(2, 8),
                      content: content
                    }].concat(_toConsumableArray(_this2.state.timeLines)),
                    content: content
                  });
                });
                this.setState({
                  client: client
                });

              case 11:
              case "end":
                return _context.stop();
            }
          }
        }, _callee, this);
      }));

      function componentDidMount() {
        return _componentDidMount.apply(this, arguments);
      }

      return componentDidMount;
    }()
  }, {
    key: "timeLineClicked",
    value: function timeLineClicked(line) {
      this.setState({
        content: line.content
      });
    }
  }, {
    key: "publish",
    value: function publish(values) {
      var content = values.content;
      var payload = null;

      if (content) {
        if (this.props.type === 'gpb' && this.state.protoType) {
          var contentObj = null;

          try {
            contentObj = JSON.parse(content);

            try {
              payload = this.state.protoType.encode(contentObj).finish();
            } catch (e) {
              _antd.notification.warn({
                message: '未以GPB格式发布',
                description: 'gpb加密序列化失败,转为普通字符串发布...'
              });

              payload = Buffer.from(content, 'utf-8');
            }
          } catch (e) {
            _antd.notification.warn({
              message: '未以GPB格式发布',
              description: '转为JSON对象失败,转为普通字符串发布...'
            });

            payload = Buffer.from(content, 'utf-8');
          }
        } else {
          payload = Buffer.from(content, 'utf-8');
        }

        this.state.client.publish(this.props.topic, payload);
      }
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      console.log('------unmount sub------');
      window.removeEventListener('resize', this.resize);

      if (this.state.client) {
        this.state.client.end({
          force: true
        });
      }
    }
  }, {
    key: "render",
    value: function render() {
      var _this3 = this;

      return /*#__PURE__*/_react["default"].createElement("div", {
        style: {
          minHeight: '600px',
          overflow: 'auto'
        }
      }, /*#__PURE__*/_react["default"].createElement(_antd.Row, {
        style: {
          marginLeft: 15
        }
      }, /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 8
      }, /*#__PURE__*/_react["default"].createElement(_antd.Row, null, /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 12
      }, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        icon: this.state.pauseIcon,
        onClick: function onClick() {
          var pause = !_this3.state.pause;

          _this3.setState({
            pause: pause
          });

          if (pause) {
            _this3.setState({
              pauseIcon: /*#__PURE__*/_react["default"].createElement(_icons.PlayCircleTwoTone, null),
              pauseText: '继续'
            });
          } else {
            _this3.setState({
              pauseIcon: /*#__PURE__*/_react["default"].createElement(_icons.PauseCircleTwoTone, {
                twoToneColor: "#eb2f96"
              }),
              pauseText: '暂停'
            });
          }
        }
      }, this.state.pauseText), " \xA0", /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        onClick: function onClick() {
          return _this3.setState({
            drawerVisible: !_this3.state.drawerVisible
          });
        }
      }, "\u53D1\u5E03"))), /*#__PURE__*/_react["default"].createElement("br", null), /*#__PURE__*/_react["default"].createElement(_antd.Row, null, /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 24
      }, /*#__PURE__*/_react["default"].createElement(_antd.Timeline, {
        style: {
          overflow: 'auto',
          height: this.state.contentMaxHeigth + 'px'
        }
      }, _.map(this.state.timeLines, function (line) {
        return /*#__PURE__*/_react["default"].createElement(_antd.Timeline.Item, {
          color: "blue"
        }, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
          type: "link",
          onClick: function onClick() {
            return _this3.timeLineClicked(line);
          }
        }, /*#__PURE__*/_react["default"].createElement(_icons.SmileTwoTone, null), line.topic), /*#__PURE__*/_react["default"].createElement("p", null, line.time));
      }))))), /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 16
      }, /*#__PURE__*/_react["default"].createElement(_antd.Drawer, {
        title: "\u53D1\u5E03",
        placement: "top",
        closable: true,
        mask: false,
        maskClosable: false,
        visible: this.state.drawerVisible,
        getContainer: false,
        onClose: function onClose() {
          return _this3.setState({
            drawerVisible: false
          });
        },
        style: {
          position: 'relative',
          marginBottom: '20px'
        },
        height: 320
      }, /*#__PURE__*/_react["default"].createElement(_Form["default"], {
        name: "pubForm",
        onFinish: this.publish
      }, /*#__PURE__*/_react["default"].createElement(_Form["default"].Item, {
        label: "\u53D1\u5E03\u5185\u5BB9",
        name: "content"
      }, /*#__PURE__*/_react["default"].createElement(_TextArea["default"], {
        rows: 5
      })), /*#__PURE__*/_react["default"].createElement(_Form["default"].Item, null, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        type: "primary",
        htmlType: "submit"
      }, "\u53D1\u5E03")))), /*#__PURE__*/_react["default"].createElement(_antd.Card, {
        style: {
          overflow: 'auto',
          height: this.state.contentMaxHeigth + 'px'
        }
      }, this.state.content))));
    }
  }]);

  return Sub;
}(_react["default"].Component);

exports["default"] = Sub;