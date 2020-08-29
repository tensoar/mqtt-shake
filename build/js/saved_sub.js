"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;

var _react = _interopRequireDefault(require("react"));

var _antd = require("antd");

var _icons = require("@ant-design/icons");

var _Modal = _interopRequireDefault(require("antd/lib/modal/Modal"));

var _ = _interopRequireWildcard(require("lodash"));

var _storage = require("../lib/storage");

var _electron = require("electron");

function _getRequireWildcardCache() { if (typeof WeakMap !== "function") return null; var cache = new WeakMap(); _getRequireWildcardCache = function _getRequireWildcardCache() { return cache; }; return cache; }

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } if (obj === null || _typeof(obj) !== "object" && typeof obj !== "function") { return { "default": obj }; } var cache = _getRequireWildcardCache(); if (cache && cache.has(obj)) { return cache.get(obj); } var newObj = {}; var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null; if (desc && (desc.get || desc.set)) { Object.defineProperty(newObj, key, desc); } else { newObj[key] = obj[key]; } } } newObj["default"] = obj; if (cache) { cache.set(obj, newObj); } return newObj; }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

function _typeof(obj) { "@babel/helpers - typeof"; if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") { _typeof = function _typeof(obj) { return typeof obj; }; } else { _typeof = function _typeof(obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }; } return _typeof(obj); }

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

var SavedSub = /*#__PURE__*/function (_React$Component) {
  _inherits(SavedSub, _React$Component);

  var _super = _createSuper(SavedSub);

  function SavedSub(props) {
    var _this;

    _classCallCheck(this, SavedSub);

    _this = _super.call(this, props);
    _this.state = {
      savedSubs: [],
      tableLoading: true,
      columns: [{
        title: '备注',
        dataIndex: 'note',
        width: 150
      }, {
        title: 'Ip',
        dataIndex: 'ip',
        width: 150
      }, {
        title: '端口',
        dataIndex: 'port'
      }, {
        title: '主题',
        dataIndex: 'topic'
      }, {
        title: '负载类型',
        dataIndex: 'type'
      }, {
        title: '操作',
        dataIndex: 'operation',
        render: function render(__, record) {
          return /*#__PURE__*/_react["default"].createElement(_antd.Row, null, /*#__PURE__*/_react["default"].createElement(_antd.Col, {
            span: 12
          }, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
            onClick: function onClick() {
              return _this.openSub(record);
            }
          }, "\u6253\u5F00")), /*#__PURE__*/_react["default"].createElement(_antd.Col, {
            span: 12
          }, /*#__PURE__*/_react["default"].createElement(_antd.Popconfirm, {
            title: "\u786E\u5B9A\u5220\u9664?",
            okText: "Yes",
            cancelText: "No",
            onConfirm: function onConfirm() {
              return _this.deleteSub(record);
            }
          }, /*#__PURE__*/_react["default"].createElement("a", {
            href: "#"
          }, "\u5220\u9664"))));
        }
      }]
    };
    _this.componentDidMount = _this.componentDidMount.bind(_assertThisInitialized(_this));
    _this.deleteSub = _this.deleteSub.bind(_assertThisInitialized(_this));
    return _this;
  }

  _createClass(SavedSub, [{
    key: "openSub",
    value: function openSub(record) {
      _electron.ipcRenderer.send('open_sub', record.note);
    }
  }, {
    key: "deleteSub",
    value: function () {
      var _deleteSub = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(record) {
        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                this.setState({
                  tableLoading: true
                });
                _context.next = 3;
                return _storage.subDb.removeSync({
                  note: record.note
                });

              case 3:
                this.setState({
                  savedSubs: _.filter(this.state.savedSubs, function (it) {
                    return it.note !== record.note;
                  })
                });
                this.setState({
                  tableLoading: false
                });

              case 5:
              case "end":
                return _context.stop();
            }
          }
        }, _callee, this);
      }));

      function deleteSub(_x) {
        return _deleteSub.apply(this, arguments);
      }

      return deleteSub;
    }()
  }, {
    key: "componentDidMount",
    value: function () {
      var _componentDidMount = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3() {
        var _this2 = this;

        var subRecords;
        return regeneratorRuntime.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                _context3.next = 2;
                return _storage.subDb.findAllSync();

              case 2:
                subRecords = _context3.sent;
                this.setState({
                  savedSubs: _.map(subRecords, function (it) {
                    return _.assignIn(it, {
                      key: it._id
                    });
                  })
                });
                this.setState({
                  tableLoading: false
                });

                _electron.ipcRenderer.on('reload_saved_sub', /*#__PURE__*/function () {
                  var _ref = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(event) {
                    var subRecords;
                    return regeneratorRuntime.wrap(function _callee2$(_context2) {
                      while (1) {
                        switch (_context2.prev = _context2.next) {
                          case 0:
                            _context2.next = 2;
                            return _storage.subDb.findAllSync();

                          case 2:
                            subRecords = _context2.sent;

                            _this2.setState({
                              savedSubs: _.map(subRecords, function (it) {
                                return _.assignIn(it, {
                                  key: it._id
                                });
                              })
                            });

                          case 4:
                          case "end":
                            return _context2.stop();
                        }
                      }
                    }, _callee2);
                  }));

                  return function (_x2) {
                    return _ref.apply(this, arguments);
                  };
                }());

              case 6:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, this);
      }));

      function componentDidMount() {
        return _componentDidMount.apply(this, arguments);
      }

      return componentDidMount;
    }()
  }, {
    key: "render",
    value: function render() {
      return /*#__PURE__*/_react["default"].createElement(_antd.Table, {
        columns: this.state.columns,
        dataSource: this.state.savedSubs,
        pagination: {
          pageSize: 20
        },
        loading: this.state.tableLoading
      });
    }
  }]);

  return SavedSub;
}(_react["default"].Component);

exports["default"] = SavedSub;