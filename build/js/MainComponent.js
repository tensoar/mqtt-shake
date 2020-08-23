"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;

var _react = _interopRequireDefault(require("react"));

var _antd = require("antd");

var _icons = require("@ant-design/icons");

var _SubMenu = _interopRequireDefault(require("antd/lib/menu/SubMenu"));

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { "default": obj }; }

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

var Header = _antd.Layout.Header,
    Content = _antd.Layout.Content,
    Sider = _antd.Layout.Sider; // require("antd/dist/antd.css");
// require("../css/main.css");

var MainComponent = /*#__PURE__*/function (_React$Component) {
  _inherits(MainComponent, _React$Component);

  var _super = _createSuper(MainComponent);

  function MainComponent(props) {
    var _this;

    _classCallCheck(this, MainComponent);

    _this = _super.call(this, props);
    _this.state = {
      collapsed: false
    };
    _this.onCollapse = _this.onCollapse.bind(_assertThisInitialized(_this));
    return _this;
  }

  _createClass(MainComponent, [{
    key: "onCollapse",
    value: function onCollapse(collapsed) {
      this.setState({
        collapsed: collapsed
      });
    }
  }, {
    key: "render",
    value: function render() {
      return /*#__PURE__*/_react["default"].createElement(_antd.Layout, {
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
        key: "1",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.PieChartOutlined, null)
      }, "\u4FDD\u5B58\u7684"), /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "2",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.DesktopOutlined, null)
      }, "GPB"), /*#__PURE__*/_react["default"].createElement(_SubMenu["default"], {
        key: "3",
        icon: /*#__PURE__*/_react["default"].createElement(_icons.UserOutlined, null),
        title: "\u6253\u5F00\u7684"
      }, /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "4"
      }, "1111"), /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "5"
      }, "2222"), /*#__PURE__*/_react["default"].createElement(_antd.Menu.Item, {
        key: "6"
      }, "3333")))), /*#__PURE__*/_react["default"].createElement(_antd.Layout, {
        className: "site-layout"
      }, /*#__PURE__*/_react["default"].createElement(Header, {
        className: "site-layout-background",
        style: {
          padding: 0
        }
      }), /*#__PURE__*/_react["default"].createElement(Content, {
        style: {
          margin: '16px 16px'
        }
      }, /*#__PURE__*/_react["default"].createElement("div", {
        className: "site-layout-background",
        style: {
          padding: 24,
          minHeight: 360
        }
      }, /*#__PURE__*/_react["default"].createElement("p", null, "dsjfkdsjfkdsk")))));
    }
  }]);

  return MainComponent;
}(_react["default"].Component);

exports["default"] = MainComponent;
;