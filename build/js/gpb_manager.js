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

var GpbManager = /*#__PURE__*/function (_React$Component) {
  _inherits(GpbManager, _React$Component);

  var _super = _createSuper(GpbManager);

  function GpbManager(props) {
    var _this;

    _classCallCheck(this, GpbManager);

    _this = _super.call(this, props);
    _this.state = {
      addGpbModalVisible: false,
      confirmLoading: false,
      gpbFiles: [],
      tableLoading: true,
      columns: [{
        title: '备注',
        dataIndex: 'note',
        width: 150
      }, {
        title: '名称',
        dataIndex: 'name',
        width: 150
      }, {
        title: '路径',
        dataIndex: 'path'
      }, {
        title: '操作',
        dataIndex: 'operation',
        render: function render(__, record) {
          return /*#__PURE__*/_react["default"].createElement(_antd.Popconfirm, {
            title: "\u786E\u5B9A\u5220\u9664?",
            okText: "Yes",
            cancelText: "No",
            onConfirm: function onConfirm() {
              return _this.deleteGpb(record);
            }
          }, /*#__PURE__*/_react["default"].createElement("a", {
            href: "#"
          }, "\u5220\u9664"));
        }
      }],
      uploadFileList: []
    };
    _this.formRef = /*#__PURE__*/_react["default"].createRef();
    _this.addGpb = _this.addGpb.bind(_assertThisInitialized(_this));
    _this.cancelAddGpb = _this.cancelAddGpb.bind(_assertThisInitialized(_this));
    _this.componentDidMount = _this.componentDidMount.bind(_assertThisInitialized(_this));
    _this.deleteGpb = _this.deleteGpb.bind(_assertThisInitialized(_this));
    _this.handleUploadChange = _this.handleUploadChange.bind(_assertThisInitialized(_this));
    return _this;
  }

  _createClass(GpbManager, [{
    key: "addGpb",
    value: function () {
      var _addGpb = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(values) {
        var fileList, gpbFile, note, checkGpb, newDoc;
        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                if (values.gpb) {
                  _context.next = 4;
                  break;
                }

                _antd.message.error('未选择GPB文件');

                this.setState({
                  confirmLoading: false
                });
                return _context.abrupt("return");

              case 4:
                fileList = values.gpb.fileList;

                if (!(!fileList || fileList.length === 0)) {
                  _context.next = 9;
                  break;
                }

                _antd.message.error('未选择GPB文件');

                this.setState({
                  confirmLoading: false
                });
                return _context.abrupt("return");

              case 9:
                gpbFile = fileList[0];
                this.setState({
                  confirmLoading: true
                });

                if (values.note) {
                  _context.next = 15;
                  break;
                }

                _antd.message.error("\u672A\u586B\u5199\u5907\u6CE8");

                this.setState({
                  confirmLoading: false
                });
                return _context.abrupt("return");

              case 15:
                note = values.note;
                _context.next = 18;
                return _storage.gpbDb.findOneSync({
                  note: note
                });

              case 18:
                checkGpb = _context.sent;

                if (!checkGpb) {
                  _context.next = 23;
                  break;
                }

                _antd.message.error("\u5907\u6CE8\u5DF2\u5B58\u5728");

                this.setState({
                  confirmLoading: false
                });
                return _context.abrupt("return");

              case 23:
                _context.next = 25;
                return _storage.gpbDb.insertSync({
                  note: note,
                  name: gpbFile.name,
                  path: gpbFile.originFileObj.path
                });

              case 25:
                newDoc = _context.sent;

                if (newDoc) {
                  this.setState({
                    gpbFiles: [].concat(_toConsumableArray(this.state.gpbFiles), [_.assignIn(newDoc, {
                      key: newDoc._id
                    })])
                  });
                }

                this.setState({
                  addGpbModalVisible: false,
                  confirmLoading: false,
                  uploadFileList: []
                });
                this.formRef.current.resetFields();

              case 29:
              case "end":
                return _context.stop();
            }
          }
        }, _callee, this);
      }));

      function addGpb(_x) {
        return _addGpb.apply(this, arguments);
      }

      return addGpb;
    }()
  }, {
    key: "handleUploadChange",
    value: function handleUploadChange(values) {
      var fileList = values.fileList;

      if (fileList.length > 1) {
        fileList = fileList.slice(-1);
      }

      this.setState({
        uploadFileList: fileList
      });
    }
  }, {
    key: "deleteGpb",
    value: function () {
      var _deleteGpb = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(record) {
        return regeneratorRuntime.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                this.setState({
                  tableLoading: true
                });
                _context2.next = 3;
                return _storage.gpbDb.removeSync({
                  note: record.note
                });

              case 3:
                this.setState({
                  gpbFiles: _.filter(this.state.gpbFiles, function (it) {
                    return it.note !== record.note;
                  })
                });
                this.setState({
                  tableLoading: false
                });

                _antd.notification.warning({
                  message: '已删除',
                  description: '已删除条目',
                  duration: 2
                });

              case 6:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, this);
      }));

      function deleteGpb(_x2) {
        return _deleteGpb.apply(this, arguments);
      }

      return deleteGpb;
    }()
  }, {
    key: "cancelAddGpb",
    value: function cancelAddGpb() {
      this.setState({
        addGpbModalVisible: false
      });
      this.formRef.current.resetFields();

      _antd.notification.warning({
        message: '已取消',
        description: '已取消添加',
        duration: 2,
        uploadFileList: []
      });
    }
  }, {
    key: "componentDidMount",
    value: function () {
      var _componentDidMount = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3() {
        var gpbFiles;
        return regeneratorRuntime.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                _context3.next = 2;
                return _storage.gpbDb.findAllSync();

              case 2:
                gpbFiles = _context3.sent;
                this.setState({
                  gpbFiles: _.map(gpbFiles, function (it) {
                    return _.assignIn(it, {
                      key: it._id
                    });
                  })
                });
                this.setState({
                  tableLoading: false
                });

              case 5:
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
      var _this2 = this;

      return /*#__PURE__*/_react["default"].createElement("div", null, /*#__PURE__*/_react["default"].createElement(_Modal["default"], {
        title: "\u6DFB\u52A0GPB",
        visible: this.state.addGpbModalVisible,
        confirmLoading: this.state.confirmLoading,
        footer: null
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form, {
        name: "addGpbForm",
        ref: this.formRef,
        onFinish: this.addGpb
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "\u5907\u6CE8",
        name: "note",
        rules: [{
          required: true,
          message: "请填写备注信息"
        }]
      }, /*#__PURE__*/_react["default"].createElement(_antd.Input, null)), /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, {
        label: "\u9009\u62E9GPB",
        name: "gpb"
      }, /*#__PURE__*/_react["default"].createElement(_antd.Upload, {
        fileList: this.state.uploadFileList,
        onChange: this.handleUploadChange
      }, /*#__PURE__*/_react["default"].createElement(_antd.Button, null, /*#__PURE__*/_react["default"].createElement(_icons.UploadOutlined, null), " \u9009\u62E9GPB\u6587\u4EF6"))), /*#__PURE__*/_react["default"].createElement("br", null), /*#__PURE__*/_react["default"].createElement(_antd.Row, null, /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 12
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, null, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        type: "primary",
        htmlType: "submit"
      }, "\u786E\u5B9A"))), /*#__PURE__*/_react["default"].createElement(_antd.Col, {
        span: 12
      }, /*#__PURE__*/_react["default"].createElement(_antd.Form.Item, null, /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        type: "waining",
        htmlType: "button",
        onClick: this.cancelAddGpb
      }, "\u53D6\u6D88")))))), /*#__PURE__*/_react["default"].createElement(_antd.Button, {
        type: "primary",
        onClick: function onClick() {
          return _this2.setState({
            addGpbModalVisible: true
          });
        }
      }, "\u6DFB\u52A0GPB"), /*#__PURE__*/_react["default"].createElement(_antd.Table, {
        columns: this.state.columns,
        dataSource: this.state.gpbFiles,
        pagination: {
          pageSize: 20
        },
        loading: this.state.tableLoading
      }));
    }
  }]);

  return GpbManager;
}(_react["default"].Component); // window.onload = () => {
//     ReactDOM.render(<GpbManager />, document.getElementById('gpb_manager'));
// }


exports["default"] = GpbManager;