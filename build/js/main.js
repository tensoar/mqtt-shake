"use strict";

var _electron = require("electron");

var _react = _interopRequireDefault(require("react"));

var _reactDom = _interopRequireDefault(require("react-dom"));

var _antd = require("antd");

var _icons = require("@ant-design/icons");

var _SubMenu = _interopRequireDefault(require("antd/lib/menu/SubMenu"));

var _Modal = _interopRequireDefault(require("antd/lib/modal/Modal"));

var _ = _interopRequireWildcard(require("lodash"));

var _gpb_manager = _interopRequireDefault(require("../js/gpb_manager"));

var _saved_sub = _interopRequireDefault(require("../js/saved_sub"));

var _storage = require("../lib/storage");

var _sub = _interopRequireDefault(require("../js/sub"));

function _getRequireWildcardCache() { if (typeof WeakMap !== "function") return null; var cache = new WeakMap(); _getRequireWildcardCache = function _getRequireWildcardCache() { return cache; }; return cache; }

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } if (obj === null || _typeof(obj) !== "object" && typeof obj !== "function") { return { "default": obj }; } var cache = _getRequireWildcardCache(); if (cache && cache.has(obj)) { return cache.get(obj); } var newObj = {}; var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null; if (desc && (desc.get || desc.set)) { Object.defineProperty(newObj, key, desc); } else { newObj[key] = obj[key]; } } } newObj["default"] = obj; if (cache) { cache.set(obj, newObj); } return newObj; }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

function _typeof(obj) { "@babel/helpers - typeof"; if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") { _typeof = function _typeof(obj) { return typeof obj; }; } else { _typeof = function _typeof(obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }; } return _typeof(obj); }

function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }

function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }

function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }

function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && Symbol.iterator in Object(iter)) return Array.from(iter); }

function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }

function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }

function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }

function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }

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

var Header = _antd.Layout.Header,
    Content = _antd.Layout.Content,
    Sider = _antd.Layout.Sider;
var TabPane = _antd.Tabs.TabPane;

var MainComponent = /*#__PURE__*/function (_React$Component) {
  _inherits(MainComponent, _React$Component);

  var _super = _createSuper(MainComponent);

  function MainComponent(props) {
    var _this;

    _classCallCheck(this, MainComponent);

    _this = _super.call(this, props);
    _this.state = {
      gpbField: /*#__PURE__*/_react["default"].createElement("div", null),
      collapsed: false,
      modalVisible: false,
      confirmLoading: false,
      curPaneKey: 'panel_sub',
      gpbFileSelectLoading: false,
      tabPanes: [{
        title: "保存的订阅",
        key: 'panel_sub',
        closable: true,
        component: /*#__PURE__*/_react["default"].createElement(_saved_sub["default"], null)
      }],
      openedPnes: [{
        key: 'panel_sub',
        title: "保存的订阅"
      }],
      gpbFileOptions: [],
      layoutHeader: '保存的订阅'
    };
    _this.onCollapse = _this.onCollapse.bind(_assertThisInitialized(_this));
    _this.addSub = _this.addSub.bind(_assertThisInitialized(_this));
    _this.cancelAddSub = _this.cancelAddSub.bind(_assertThisInitialized(_this));
    _this.editTab = _this.editTab.bind(_assertThisInitialized(_this));
    _this.openTab = _this.openTab.bind(_assertThisInitialized(_this));
    _this.getGpbFiles = _this.initGpbFileOptions.bind(_assertThisInitialized(_this));
    _this.gpbFieldControl = _this.gpbFieldControl.bind(_assertThisInitialized(_this));
    _this.addSubFormRef = /*#__PURE__*/_react["default"].createRef();
    return _this;
  }

  _createClass(MainComponent, [{
    key: "componentDidMount",
    value: function () {
      var _componentDidMount = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2() {
        var _this2 = this;

        return regeneratorRuntime.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                _electron.ipcRenderer.on('open_sub', /*#__PURE__*/function () {
                  var _ref = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(event, note) {
                    var sub;
                    return regeneratorRuntime.wrap(function _callee$(_context) {
                      while (1) {
                        switch (_context.prev = _context.next) {
                          case 0:
                            _context.next = 2;
                            return _storage.subDb.findOneSync({
                              note: note
                            });

                          case 2:
                            sub = _context.sent;

                            _this2.openTab("$panel_".concat(sub._id), sub);

                          case 4:
                          case "end":
                            return _context.stop();
                        }
                      }
                    }, _callee);
                  }));

                  return function (_x, _x2) {
                    return _ref.apply(this, arguments);
                  };
                }());

              case 1:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2);
      }));

      function componentDidMount() {
        return _componentDidMount.apply(this, arguments);
      }

      return componentDidMount;
    }()
  }, {
    key: "onCollapse",
    value: function onCollapse(collapsed) {
      this.setState({
        collapsed: collapsed
      });

      _electron.ipcRenderer.send('collapsed', collapsed ? 1 : 0);
    }
  }, {
    key: "gpbFieldControl",
    value: function () {
      var _gpbFieldControl = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(show) {
        return regeneratorRuntime.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                if (show) {
                  _context3.next = 4;
                  break;
                }

                this.setState({
                  gpbField: /*#__PURE__*/_react["default"].createElement("div", null)
                });
                _context3.next = 7;
                break;

              case 4:
                _context3.next = 6;
                return this.initGpbFileOptions();

              case 6:
                this.setState({
                  gpbField: /*#__PURE__*/_react["default"].createElement("div", null, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
                    label: "GPB",
                    name: "gpb",
                    rules: [{
                      required: true,
                      message: "请选择gpb文件"
                    }]
                  }, /*#__PURE__*/_react["default"].createElement(_antd.Select, {
                    placeholder: "\u9009\u62E9gpb\u6587\u4EF6",
                    loading: this.state.gpbFileSelectLoading // onDropdownVisibleChange={open => {
                    //     this.setState({gpbFileSelectLoading: open? true: false});
                    //     if (open) {
                    //         this.initGpbFileOptions()
                    //     }
                    // }}
                    ,
                    options: this.state.gpbFileOptions,
                    allowClear: true
                  })), /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
                    label: "GPB\u6D88\u606F\u7C7B\u578B",
                    name: "messageType",
                    rules: [{
                      required: true,
                      message: "请填写对应的gpb消息类型名称"
                    }]
                  }, /*#__PURE__*/_react["default"].createElement(_antd.Input, null)))
                });

              case 7:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, this);
      }));

      function gpbFieldControl(_x3) {
        return _gpbFieldControl.apply(this, arguments);
      }

      return gpbFieldControl;
    }()
  }, {
    key: "addSub",
    value: function () {
      var _addSub = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(values) {
        var newSub;
        return regeneratorRuntime.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                this.setState({
                  confirmLoading: true
                });
                _context4.next = 3;
                return _storage.subDb.findOneSync({
                  note: values.note
                });

              case 3:
                if (!_context4.sent) {
                  _context4.next = 7;
                  break;
                }

                _antd.message.warning('备注名称已存在');

                this.setState({
                  confirmLoading: false
                });
                return _context4.abrupt("return");

              case 7:
                _context4.next = 9;
                return _storage.subDb.insertSync(values);

              case 9:
                newSub = _context4.sent;
                this.openTab("$panel_".concat(newSub._id), newSub);
                this.setState({
                  confirmLoading: false,
                  modalVisible: false
                });
                this.setState({
                  gpbField: /*#__PURE__*/_react["default"].createElement("div", null)
                });

                _electron.ipcRenderer.send('reload_saved_sub');

                this.addSubFormRef.current.resetFields();

              case 15:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, this);
      }));

      function addSub(_x4) {
        return _addSub.apply(this, arguments);
      }

      return addSub;
    }()
  }, {
    key: "cancelAddSub",
    value: function cancelAddSub() {
      this.setState({
        confirmLoading: false,
        modalVisible: false
      });

      _antd.notification.warning({
        message: 'Notification Title',
        description: '已取消添加订阅',
        duration: 2
      });

      this.setState({
        gpbField: /*#__PURE__*/_react["default"].createElement("div", null)
      });
      this.addSubFormRef.current.resetFields();
    }
  }, {
    key: "openTab",
    value: function openTab(key, opts) {
      var panel = _.find(this.state.tabPanes, {
        key: key
      });

      if (panel) {
        this.setState({
          curPaneKey: key,
          layoutHeader: panel.title
        });
      } else {
        var paneTitle = "",
            paneKey = "";

        if (key === 'panel_gpb') {
          paneKey = 'panel_gpb';
          paneTitle = "GPB管理";
          this.setState({
            tabPanes: [].concat(_toConsumableArray(this.state.tabPanes), [{
              title: paneTitle,
              key: paneKey,
              closable: true,
              component: /*#__PURE__*/_react["default"].createElement(_gpb_manager["default"], null)
            }]),
            layoutHeader: "GPB管理"
          });
        } else if (key === 'panel_sub') {
          paneKey = 'panel_sub';
          paneTitle = "保存的订阅";
          this.setState({
            tabPanes: [].concat(_toConsumableArray(this.state.tabPanes), [{
              title: paneTitle,
              key: paneKey,
              closable: true,
              component: /*#__PURE__*/_react["default"].createElement(_saved_sub["default"], null)
            }]),
            layoutHeader: "保存的订阅"
          });
        } else {
          paneKey = key;
          paneTitle = opts.topic;
          this.setState({
            tabPanes: [].concat(_toConsumableArray(this.state.tabPanes), [{
              title: paneTitle,
              key: paneKey,
              closable: true,
              component: /*#__PURE__*/_react["default"].createElement(_sub["default"], opts)
            }])
          });
          this.setState({
            layoutHeader: opts.topic
          });
        }

        this.setState({
          curPaneKey: key,
          openedPnes: [].concat(_toConsumableArray(this.state.openedPnes), [{
            key: paneKey,
            title: paneTitle
          }])
        });
      }
    }
  }, {
    key: "editTab",
    value: function editTab(targetKey, action) {
      switch (action) {
        case 'add':
          {
            this.openTab('panel_gpb');
            break;
          }
          ;

        case 'remove':
          {
            this.deleteTab(targetKey);
            break;
          }
      } // this[action](targetKey);

    }
  }, {
    key: "deleteTab",
    value: function deleteTab(targetKey) {
      var _this$state = this.state,
          tabPanes = _this$state.tabPanes,
          curPaneKey = _this$state.curPaneKey;
      var newActiveKey = curPaneKey;
      var lastIndex;

      _.forEach(tabPanes, function (pane, index) {
        if (pane.key === targetKey) {
          lastIndex = index - 1;
        }
      });

      var willClosedPane = _.find(tabPanes, function (pane) {
        return pane.key === targetKey;
      });

      var newPanes = _.filter(tabPanes, function (pane) {
        return pane.key !== targetKey;
      });

      if (newPanes.length && newActiveKey === targetKey) {
        if (lastIndex >= 0) {
          newActiveKey = newPanes[lastIndex].key;
        } else {
          newActiveKey = newPanes[0].key;
        }
      }

      this.setState({
        tabPanes: newPanes,
        curPaneKey: newActiveKey,
        openedPnes: _.filter(this.state.openedPnes, function (it) {
          return it.key !== targetKey;
        })
      });

      if (willClosedPane) {
        // delete willClosedPane;
        willClosedPane = null;
      }
    }
  }, {
    key: "initGpbFileOptions",
    value: function () {
      var _initGpbFileOptions = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee5() {
        var _this3 = this;

        var gpbFiles;
        return regeneratorRuntime.wrap(function _callee5$(_context5) {
          while (1) {
            switch (_context5.prev = _context5.next) {
              case 0:
                _context5.next = 2;
                return _storage.gpbDb.findAllSync();

              case 2:
                gpbFiles = _context5.sent;
                this.setState({
                  gpbFileOptions: _.map(gpbFiles, function (it) {
                    return {
                      label: it.note,
                      key: it._id,
                      value: it._id
                    };
                  })
                });
                console.log('options = ', this.state.gpbFileOptions);
                setTimeout(function () {
                  return _this3.setState({
                    gpbFileSelectLoading: false
                  });
                }, 1 * 1000); // this.setState({gpbFileSelectLoading: false});

              case 6:
              case "end":
                return _context5.stop();
            }
          }
        }, _callee5, this);
      }));

      function initGpbFileOptions() {
        return _initGpbFileOptions.apply(this, arguments);
      }

      return initGpbFileOptions;
    }()
  }, {
    key: "render",
    value: function render() {
      var _this4 = this;

      return /*#__PURE__*/_react["default"].createElement("div", null, /*#__PURE__*/_react["default"].createElement(_Modal["default"], {
        title: "\u65B0\u5EFA\u8BA2\u9605",
        visible: this.state.modalVisible,
        footer: null
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form, {
        ref: this.addSubFormRef,
        name: "addSubForm",
        onFinish: this.addSub
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "\u5907\u6CE8",
        name: "note",
        rules: [{
          required: true,
          message: "请填写备注信息"
        }]
      }, /*#__PURE__*/_react["default"].createElement(_antd.Input, null)), /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "IP",
        name: "ip",
        rules: [{
          required: true,
          message: "请填写ip信息"
        }]
      }, /*#__PURE__*/_react["default"].createElement(_antd.Input, null)), /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "\u7AEF\u53E3",
        name: "port",
        rules: [{
          required: true,
          message: "请填写端口信息"
        }]
      }, /*#__PURE__*/_react["default"].createElement(_antd.Input, null)), /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "\u4E3B\u9898",
        name: "topic",
        rules: [{
          required: true,
          message: "请填写主题信息(支持通配)"
        }]
      }, /*#__PURE__*/_react["default"].createElement(_antd.Input, null)), /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "\u8D1F\u8F7D\u7C7B\u578B",
        name: "type",
        rules: [{
          required: true,
          message: "请填写主题信息(支持通配)"
        }]
      }, /*#__PURE__*/_react["default"].createElement(_antd.Select, {
        placeholder: "\u9009\u62E9\u8D1F\u8F7D\u7684\u52A0\u5BC6\u7C7B\u578B",
        onChange: function onChange(value, option) {
          return _this4.gpbFieldControl(value === 'gpb');
        },
        allowClear: true
      }, /*#__PURE__*/_react["default"].createElement(_antd.Select.Option, {
        value: "plain_text"
      }, "\u666E\u901A\u5B57\u7B26\u4E32"), /*#__PURE__*/_react["default"].createElement(_antd.Select.Option, {
        value: "json"
      }, "JSON"), /*#__PURE__*/_react["default"].createElement(_antd.Select.Option, {
        value: "gpb"
      }, "Google Protocal Buffer"))), this.state.gpbField, /*#__PURE__*/_react["default"].createElement(_antd.Row, null, /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 12
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, null, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        type: "primary",
        htmlType: "submit"
      }, "\u786E\u5B9A"))), /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 12
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, null, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        type: "waining",
        htmlType: "button",
        onClick: this.cancelAddSub
      }, "\u53D6\u6D88")))))), /*#__PURE__*/_react["default"].createElement(_antd.Layout, {
        style: {
          minHeight: '100vh'
        }
      }, /*#__PURE__*/_react["default"].createElement(Sider, {
        collapsible: true,
        collapsed: this.state.collapsed,
        onCollapse: this.onCollapse
      }, /*#__PURE__*/_react["default"].createElement("div", {
        className: "logo"
      }), /*#__PURE__*/_react["default"].createElement(_antd.Menu, {
        theme: "dark",
        defaultSelectedKeys: ['1'],
        mode: "inline"
      }, /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "menu_saved",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.PieChartOutlined, null),
        onClick: function onClick() {
          return _this4.openTab('panel_sub');
        }
      }, "\u4FDD\u5B58\u7684\u8BA2\u9605"), /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "menu_gpb",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.DesktopOutlined, null),
        onClick: function onClick() {
          return _this4.openTab('panel_gpb');
        }
      }, "GPB"), /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "menu_new",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.PieChartOutlined, null),
        onClick: function onClick() {
          return _this4.setState({
            modalVisible: !_this4.state.modalVisible
          });
        }
      }, "\u65B0\u5EFA"), /*#__PURE__*/_react["default"].createElement(_SubMenu["default"], {
        key: "menu_opened",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.UserOutlined, null),
        title: "\u6253\u5F00\u7684"
      }, _.map(this.state.openedPnes, function (op) {
        return /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
          key: op.key,
          onClick: function onClick() {
            return _this4.openTab(op.key);
          }
        }, op.title);
      })))), /*#__PURE__*/_react["default"].createElement(_antd.Layout, {
        className: "site-layout"
      }, /*#__PURE__*/_react["default"].createElement(Header, {
        className: "site-layout-background",
        style: {
          paddingLeft: 20
        }
      }, /*#__PURE__*/_react["default"].createElement("h3", null, /*#__PURE__*/_react["default"].createElement("span", null, /*#__PURE__*/_react["default"].createElement(_icons.EnvironmentTwoTone, null)), "\xA0", this.state.layoutHeader)), /*#__PURE__*/_react["default"].createElement(Content, {
        style: {
          margin: '16px 16px',
          minHeight: '500px'
        }
      }, /*#__PURE__*/_react["default"].createElement("div", {
        className: "site-layout-background",
        style: {
          padding: 24,
          minHeight: 360
        }
      }, /*#__PURE__*/_react["default"].createElement(_antd.Tabs, {
        type: "editable-card",
        onChange: this.openTab,
        activeKey: this.state.curPaneKey,
        onEdit: this.editTab,
        hideAdd: true
      }, this.state.tabPanes.map(function (pane) {
        return /*#__PURE__*/_react["default"].createElement(TabPane, {
          tab: pane.title,
          key: pane.key,
          closable: pane.closable,
          style: {
            position: 'relative'
          }
        }, pane.component);
      })))))));
    }
  }]);

  return MainComponent;
}(_react["default"].Component);

;

window.onload = function () {
  _reactDom["default"].render( /*#__PURE__*/_react["default"].createElement(MainComponent, null), document.getElementById("main"));
};